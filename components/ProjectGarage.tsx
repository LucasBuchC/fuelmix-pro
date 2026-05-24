'use client';

import { ChangeEvent, useEffect, useMemo, useState } from 'react';
import {
  Camera,
  Car,
  FileText,
  ImagePlus,
  Save,
  Trash2,
  User,
  Wrench,
} from 'lucide-react';
import { GaragePhoto, GarageProfile, Vehicle } from '@/lib/types';
import {
  clearGarageProfile,
  loadGarageProfile,
  saveGarageProfile,
} from '@/lib/vehicleStorage';

interface ProjectGarageProps {
  selectedVehicle: Vehicle | null;
  buildProfileName: string;
}

const MAX_PHOTOS = 6;
const MAX_IMAGE_EDGE = 1200;
const IMAGE_QUALITY = 0.82;

const EMPTY_PROFILE: GarageProfile = {
  projectName: '',
  driverName: '',
  year: '',
  platform: '',
  engine: '',
  aspiration: '',
  ecu: '',
  powerGoal: '',
  modifications: '',
  notes: '',
  photos: [],
};

function createPhotoId(): string {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

async function resizeImage(file: File): Promise<string> {
  const dataUrl = await readFileAsDataUrl(file);

  try {
    const image = await loadImage(dataUrl);
    const scale = Math.min(1, MAX_IMAGE_EDGE / Math.max(image.width, image.height));
    const width = Math.max(1, Math.round(image.width * scale));
    const height = Math.max(1, Math.round(image.height * scale));
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');

    if (!context) return dataUrl;

    canvas.width = width;
    canvas.height = height;
    context.drawImage(image, 0, 0, width, height);

    return canvas.toDataURL('image/jpeg', IMAGE_QUALITY);
  } catch {
    return dataUrl;
  }
}

export default function ProjectGarage({
  selectedVehicle,
  buildProfileName,
}: ProjectGarageProps) {
  const [profile, setProfile] = useState<GarageProfile>(EMPTY_PROFILE);
  const [status, setStatus] = useState('');
  const [isProcessingPhotos, setIsProcessingPhotos] = useState(false);

  useEffect(() => {
    const savedProfile = loadGarageProfile();
    if (savedProfile) {
      setProfile({ ...EMPTY_PROFILE, ...savedProfile, photos: savedProfile.photos ?? [] });
    }
  }, []);

  const coverPhoto = profile.photos[0];
  const remainingPhotoSlots = MAX_PHOTOS - profile.photos.length;

  const completedFields = useMemo(() => {
    const fields = [
      profile.projectName,
      profile.driverName,
      profile.platform,
      profile.engine,
      profile.aspiration,
      profile.ecu,
      profile.powerGoal,
      profile.modifications,
    ];
    return fields.filter((value) => value.trim().length > 0).length;
  }, [profile]);

  const updateProfile = <Key extends keyof GarageProfile>(
    field: Key,
    value: GarageProfile[Key]
  ) => {
    setProfile((currentProfile) => ({ ...currentProfile, [field]: value }));
    setStatus('');
  };

  const handleUseSelectedVehicle = () => {
    if (!selectedVehicle) return;

    setProfile((currentProfile) => ({
      ...currentProfile,
      projectName:
        currentProfile.projectName || `${selectedVehicle.brand} ${selectedVehicle.name}`,
      platform: `${selectedVehicle.brand} ${selectedVehicle.name}`,
      notes:
        currentProfile.notes ||
        `Tanque cadastrado: ${selectedVehicle.tankCapacity}L. Perfil atual: ${buildProfileName}.`,
    }));
    setStatus('Veiculo aplicado na ficha.');
  };

  const handlePhotoUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const files = Array.from(input.files ?? []).filter((file) =>
      file.type.startsWith('image/')
    );

    if (files.length === 0 || remainingPhotoSlots <= 0) {
      input.value = '';
      return;
    }

    setIsProcessingPhotos(true);
    setStatus('Processando imagens...');

    const photosToAdd = files.slice(0, remainingPhotoSlots);
    const photos: GaragePhoto[] = await Promise.all(
      photosToAdd.map(async (file) => ({
        id: createPhotoId(),
        name: file.name,
        dataUrl: await resizeImage(file),
        createdAt: new Date().toISOString(),
      }))
    );

    setProfile((currentProfile) => ({
      ...currentProfile,
      photos: [...currentProfile.photos, ...photos],
    }));
    setIsProcessingPhotos(false);
    setStatus(`${photos.length} foto${photos.length > 1 ? 's' : ''} adicionada${photos.length > 1 ? 's' : ''}.`);
    input.value = '';
  };

  const handleRemovePhoto = (photoId: string) => {
    setProfile((currentProfile) => ({
      ...currentProfile,
      photos: currentProfile.photos.filter((photo) => photo.id !== photoId),
    }));
    setStatus('Foto removida.');
  };

  const handleSave = () => {
    const saved = saveGarageProfile(profile);
    setStatus(
      saved
        ? 'Garagem salva neste navegador.'
        : 'Nao foi possivel salvar. Remova algumas fotos e tente novamente.'
    );
  };

  const handleClear = () => {
    clearGarageProfile();
    setProfile(EMPTY_PROFILE);
    setStatus('Garagem limpa.');
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(280px,0.9fr)_1.3fr]">
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
              <Camera className="w-4 h-4 text-orange-500" />
              Garagem do Projeto
            </h3>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              Ficha, setup e fotos do carro em preparacao.
            </p>
          </div>
          <span className="rounded-full bg-zinc-900 px-3 py-1 text-xs font-bold text-orange-300 dark:bg-orange-500/10">
            {completedFields}/8 ficha
          </span>
        </div>

        <div className="overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950">
          {coverPhoto ? (
            <div className="relative aspect-[4/3]">
              <img
                src={coverPhoto.dataUrl}
                alt={coverPhoto.name}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 text-white">
                <div className="text-xl font-black">
                  {profile.projectName || selectedVehicle?.name || 'Projeto sem nome'}
                </div>
                <div className="text-sm text-zinc-200">
                  {profile.powerGoal || buildProfileName}
                </div>
              </div>
            </div>
          ) : (
            <label className="flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-3 border border-dashed border-zinc-300 text-center text-zinc-500 transition-colors hover:bg-white/60 dark:border-zinc-700 dark:hover:bg-zinc-900/70">
              <ImagePlus className="w-9 h-9 text-orange-500" />
              <span className="text-sm font-semibold">Adicionar fotos do carro</span>
              <span className="max-w-52 text-xs">As imagens ficam salvas localmente no navegador.</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handlePhotoUpload}
                className="sr-only"
              />
            </label>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2">
          {profile.photos.map((photo) => (
            <div
              key={photo.id}
              className="group relative aspect-square overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <img src={photo.dataUrl} alt={photo.name} className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => handleRemovePhoto(photo.id)}
                className="absolute right-1 top-1 rounded-md bg-black/70 p-1 text-white opacity-0 transition-opacity group-hover:opacity-100"
                aria-label={`Remover ${photo.name}`}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}

          {remainingPhotoSlots > 0 && coverPhoto && (
            <label className="flex aspect-square cursor-pointer items-center justify-center rounded-lg border border-dashed border-zinc-300 text-zinc-500 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900">
              <ImagePlus className="w-5 h-5" />
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handlePhotoUpload}
                className="sr-only"
              />
            </label>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleSave}
            disabled={isProcessingPhotos}
            className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            Salvar garagem
          </button>
          <button
            type="button"
            onClick={handleUseSelectedVehicle}
            disabled={!selectedVehicle}
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 px-4 py-2 text-sm font-bold text-zinc-700 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
          >
            <Car className="w-4 h-4" />
            Usar selecionado
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold text-zinc-500 transition-colors hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-300"
          >
            <Trash2 className="w-4 h-4" />
            Limpar
          </button>
        </div>

        {status && (
          <div className="rounded-lg border border-zinc-200 bg-white/70 px-3 py-2 text-sm font-semibold text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950/50 dark:text-zinc-300">
            {status}
          </div>
        )}
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <label className="space-y-2">
            <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              <Car className="w-3.5 h-3.5" />
              Nome do projeto
            </span>
            <input
              value={profile.projectName}
              onChange={(event) => updateProfile('projectName', event.target.value)}
              placeholder="Ex: Jetta GLI Stage 3"
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-950 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/30 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            />
          </label>
          <label className="space-y-2">
            <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              <User className="w-3.5 h-3.5" />
              Dono / apelido
            </span>
            <input
              value={profile.driverName}
              onChange={(event) => updateProfile('driverName', event.target.value)}
              placeholder="Ex: Lucas / Buch"
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-950 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/30 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            />
          </label>
          <label className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Ano
            </span>
            <input
              value={profile.year}
              onChange={(event) => updateProfile('year', event.target.value)}
              placeholder="Ex: 2020"
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-950 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/30 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            />
          </label>
          <label className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Plataforma
            </span>
            <input
              value={profile.platform}
              onChange={(event) => updateProfile('platform', event.target.value)}
              placeholder="Ex: Golf GTI MK7"
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-950 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/30 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            />
          </label>
          <label className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Motor
            </span>
            <input
              value={profile.engine}
              onChange={(event) => updateProfile('engine', event.target.value)}
              placeholder="Ex: EA888 2.0 TSI"
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-950 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/30 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            />
          </label>
          <label className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Aspiracao / turbo
            </span>
            <input
              value={profile.aspiration}
              onChange={(event) => updateProfile('aspiration', event.target.value)}
              placeholder="Ex: IS38 / 1.8 bar"
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-950 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/30 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            />
          </label>
          <label className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              ECU / piggyback
            </span>
            <input
              value={profile.ecu}
              onChange={(event) => updateProfile('ecu', event.target.value)}
              placeholder="Ex: FuelTech / APR / OEM remap"
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-950 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/30 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            />
          </label>
          <label className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Meta de potencia
            </span>
            <input
              value={profile.powerGoal}
              onChange={(event) => updateProfile('powerGoal', event.target.value)}
              placeholder="Ex: 420 whp no E70"
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-950 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/30 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            />
          </label>
        </div>

        <label className="space-y-2 block">
          <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            <Wrench className="w-3.5 h-3.5" />
            Modificacoes principais
          </span>
          <textarea
            value={profile.modifications}
            onChange={(event) => updateProfile('modifications', event.target.value)}
            rows={4}
            placeholder="Ex: downpipe, intake, intercooler, bomba HPFP, bicos 980cc, wideband, embreagem reforcada..."
            className="w-full resize-none rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-950 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/30 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
          />
        </label>

        <label className="space-y-2 block">
          <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            <FileText className="w-3.5 h-3.5" />
            Observacoes de acerto
          </span>
          <textarea
            value={profile.notes}
            onChange={(event) => updateProfile('notes', event.target.value)}
            rows={3}
            placeholder="Ex: usar E63 no dia a dia, E75 no mapa de pista, revisar pressao de linha acima de 1.6 bar..."
            className="w-full resize-none rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-950 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/30 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
          />
        </label>
      </div>
    </div>
  );
}