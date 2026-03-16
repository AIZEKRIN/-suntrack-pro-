'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  notes?: string;
  createdAt: string;
}

interface UseLocationsReturn {
  locations: SavedLocation[];
  addLocation: (location: Omit<SavedLocation, 'id' | 'createdAt'>) => void;
  removeLocation: (id: string) => void;
  updateLocation: (id: string, updates: Partial<SavedLocation>) => void;
  isLoading: boolean;
}

const STORAGE_KEY = 'suntrack_locations';

export function useLocations(): UseLocationsReturn {
  const [locations, setLocations] = useState<SavedLocation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const isInitialized = useRef(false);

  // Load locations from localStorage on mount
  useEffect(() => {
    if (isInitialized.current) return;
    isInitialized.current = true;
    
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Use queueMicrotask to defer setState
        queueMicrotask(() => {
          setLocations(parsed);
          setIsLoading(false);
        });
      } else {
        queueMicrotask(() => {
          setIsLoading(false);
        });
      }
    } catch (error) {
      console.error('Failed to load locations:', error);
      queueMicrotask(() => {
        setIsLoading(false);
      });
    }
  }, []);

  // Save to localStorage whenever locations change
  useEffect(() => {
    if (!isLoading && typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(locations));
      } catch (error) {
        console.error('Failed to save locations:', error);
      }
    }
  }, [locations, isLoading]);

  const addLocation = useCallback((location: Omit<SavedLocation, 'id' | 'createdAt'>) => {
    const newLocation: SavedLocation = {
      ...location,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString()
    };
    setLocations(prev => [...prev, newLocation]);
  }, []);

  const removeLocation = useCallback((id: string) => {
    setLocations(prev => prev.filter(loc => loc.id !== id));
  }, []);

  const updateLocation = useCallback((id: string, updates: Partial<SavedLocation>) => {
    setLocations(prev => prev.map(loc => 
      loc.id === id ? { ...loc, ...updates } : loc
    ));
  }, []);

  return {
    locations,
    addLocation,
    removeLocation,
    updateLocation,
    isLoading
  };
}
