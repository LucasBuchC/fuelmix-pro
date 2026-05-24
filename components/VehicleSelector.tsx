'use client';

import { useState, useEffect } from 'react';
import { Car, Plus, Search, Trash2 } from 'lucide-react';
import { Vehicle } from '@/lib/types';
import {
  loadVehicles,
  saveCustomVehicle,
  deleteCustomVehicle,
} from '@/lib/vehicleStorage';

interface VehicleSelectorProps {
  selected: Vehicle | null;
  onChange: (vehicle: Vehicle) => void;
}

export default function VehicleSelector({
  selected,
  onChange,
}: VehicleSelectorProps) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newVehicle, setNewVehicle] = useState({
    name: '',
    brand: '',
    tankCapacity: '',
  });

  useEffect(() => {
    setVehicles(loadVehicles());
  }, []);

  const filteredVehicles = vehicles.filter(
    (v) =>
      v.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.brand.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const groupedVehicles = filteredVehicles.reduce((acc, vehicle) => {
    if (!acc[vehicle.brand]) {
      acc[vehicle.brand] = [];
    }
    acc[vehicle.brand].push(vehicle);
    return acc;
  }, {} as Record<string, Vehicle[]>);

  const handleAddVehicle = () => {
    const tankCapacity = Number(newVehicle.tankCapacity.replace(',', '.'));

    if (
      !newVehicle.name ||
      !newVehicle.brand ||
      !newVehicle.tankCapacity ||
      !Number.isFinite(tankCapacity) ||
      tankCapacity <= 0
    ) {
      alert('Preencha todos os campos com valores válidos!');
      return;
    }

    const vehicle = saveCustomVehicle({
      name: newVehicle.name.trim(),
      brand: newVehicle.brand.trim(),
      tankCapacity,
      customAdded: true,
    });

    setVehicles(loadVehicles());
    onChange(vehicle);
    setShowAddForm(false);
    setNewVehicle({ name: '', brand: '', tankCapacity: '' });
  };

  const handleDeleteVehicle = (vehicleId: string) => {
    if (confirm('Deseja remover este veículo?')) {
      deleteCustomVehicle(vehicleId);
      const updatedVehicles = loadVehicles();
      setVehicles(updatedVehicles);
      if (selected?.id === vehicleId) {
        onChange(updatedVehicles[0]);
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2">
          <Car className="w-4 h-4" />
          Selecione o Veículo
        </label>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="text-sm text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
        >
          <Plus className="w-4 h-4" />
          Adicionar Veículo
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Buscar veículo..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Add Form */}
      {showAddForm && (
        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800 space-y-3 animate-slide-up">
          <input
            type="text"
            placeholder="Marca (ex: Volkswagen)"
            value={newVehicle.brand}
            onChange={(e) =>
              setNewVehicle({ ...newVehicle, brand: e.target.value })
            }
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
          />
          <input
            type="text"
            placeholder="Modelo (ex: Gol G7)"
            value={newVehicle.name}
            onChange={(e) =>
              setNewVehicle({ ...newVehicle, name: e.target.value })
            }
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
          />
          <input
            type="number"
            min="1"
            step="0.1"
            placeholder="Capacidade do tanque (litros)"
            value={newVehicle.tankCapacity}
            onChange={(e) =>
              setNewVehicle({ ...newVehicle, tankCapacity: e.target.value })
            }
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
          />
          <div className="flex gap-2">
            <button
              onClick={handleAddVehicle}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
            >
              Adicionar
            </button>
            <button
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Vehicle List */}
      <div className="max-h-96 overflow-y-auto space-y-3 pr-2">
        {Object.entries(groupedVehicles).map(([brand, brandVehicles]) => (
          <div key={brand} className="space-y-2">
            <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              {brand}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {brandVehicles.map((vehicle) => (
                <div
                  key={vehicle.id}
                  className="relative group"
                >
                  <button
                    onClick={() => onChange(vehicle)}
                    className={`
                      w-full text-left p-3 rounded-lg border-2 transition-all
                      ${
                        selected?.id === vehicle.id
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                      }
                    `}
                  >
                    <div className="font-medium text-gray-900 dark:text-white">
                      {vehicle.name}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      {vehicle.tankCapacity}L
                    </div>
                  </button>

                  {vehicle.customAdded && (
                    <button
                      onClick={() => handleDeleteVehicle(vehicle.id)}
                      aria-label={`Remover ${vehicle.name}`}
                      className="absolute top-2 right-2 p-1 bg-red-100 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}

        {Object.keys(groupedVehicles).length === 0 && (
          <div className="p-4 text-center text-sm text-gray-600 dark:text-gray-400 border border-dashed border-gray-300 dark:border-gray-700 rounded-lg">
            Nenhum veículo encontrado.
          </div>
        )}
      </div>
    </div>
  );
}
