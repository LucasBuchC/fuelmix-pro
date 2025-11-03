'use client';

import { Fuel, Github } from 'lucide-react';
import { APP_NAME, COMPANY_NAME } from '@/lib/constants';

export default function Header() {
  return (
    <header className="glass-effect border-b sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-2 rounded-lg">
              <Fuel className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                {APP_NAME}
              </h1>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                by {COMPANY_NAME}
              </p>
            </div>
          </div>

          <a
            href="https://github.com/LucasBuchC"
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            aria-label="GitHub"
          >
            <Github className="w-5 h-5 text-gray-700 dark:text-gray-300" />
          </a>
        </div>
      </div>
    </header>
  );
}
