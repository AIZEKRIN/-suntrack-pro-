'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter,
  DialogClose
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { MapPin, Plus, Trash2, Navigation, Edit2 } from 'lucide-react';
import { SavedLocation } from '@/hooks/use-locations';

interface LocationsManagerProps {
  locations: SavedLocation[];
  currentLocation: { latitude: number; longitude: number } | null;
  onAddLocation: (location: Omit<SavedLocation, 'id' | 'createdAt'>) => void;
  onRemoveLocation: (id: string) => void;
  onSelectLocation: (lat: number, lon: number) => void;
  selectedLocationId?: string;
}

export function LocationsManager({
  locations,
  currentLocation,
  onAddLocation,
  onRemoveLocation,
  onSelectLocation,
  selectedLocationId
}: LocationsManagerProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newLocationName, setNewLocationName] = useState('');
  const [newLocationNotes, setNewLocationNotes] = useState('');
  const [useCurrentLocation, setUseCurrentLocation] = useState(true);
  const [customLat, setCustomLat] = useState('');
  const [customLon, setCustomLon] = useState('');

  const handleAddLocation = () => {
    if (!newLocationName.trim()) return;
    
    let lat: number, lon: number;
    
    if (useCurrentLocation && currentLocation) {
      lat = currentLocation.latitude;
      lon = currentLocation.longitude;
    } else {
      lat = parseFloat(customLat);
      lon = parseFloat(customLon);
      if (isNaN(lat) || isNaN(lon)) return;
    }
    
    onAddLocation({
      name: newLocationName.trim(),
      latitude: lat,
      longitude: lon,
      notes: newLocationNotes.trim() || undefined
    });
    
    setNewLocationName('');
    setNewLocationNotes('');
    setCustomLat('');
    setCustomLon('');
    setIsAddDialogOpen(false);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <Card className="bg-slate-900/50 border-slate-700">
      <CardHeader className="py-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm flex items-center gap-2">
            <MapPin className="w-4 h-4 text-rose-400" />
            Сохранённые локации
          </CardTitle>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline" className="h-8 gap-1">
                <Plus className="w-3 h-3" />
                Добавить
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-slate-900 border-slate-700">
              <DialogHeader>
                <DialogTitle>Новая локация</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Название</Label>
                  <Input
                    id="name"
                    placeholder="Например: Парк Горького"
                    value={newLocationName}
                    onChange={(e) => setNewLocationName(e.target.value)}
                  />
                </div>
                
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="useCurrent"
                    checked={useCurrentLocation}
                    onChange={(e) => setUseCurrentLocation(e.target.checked)}
                    className="rounded"
                  />
                  <Label htmlFor="useCurrent" className="text-sm">
                    Использовать текущее местоположение
                  </Label>
                </div>
                
                {!useCurrentLocation && (
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-2">
                      <Label htmlFor="lat">Широта</Label>
                      <Input
                        id="lat"
                        placeholder="55.7558"
                        value={customLat}
                        onChange={(e) => setCustomLat(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lon">Долгота</Label>
                      <Input
                        id="lon"
                        placeholder="37.6173"
                        value={customLon}
                        onChange={(e) => setCustomLon(e.target.value)}
                      />
                    </div>
                  </div>
                )}
                
                <div className="space-y-2">
                  <Label htmlFor="notes">Заметки (опционально)</Label>
                  <Input
                    id="notes"
                    placeholder="Лучшее время для съёмки: утро..."
                    value={newLocationNotes}
                    onChange={(e) => setNewLocationNotes(e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Отмена</Button>
                </DialogClose>
                <Button onClick={handleAddLocation} disabled={!newLocationName.trim()}>
                  Сохранить
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {locations.length === 0 ? (
          <div className="text-center py-6 text-muted-foreground">
            <MapPin className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Нет сохранённых локаций</p>
            <p className="text-xs mt-1">Добавьте места для быстрого доступа</p>
          </div>
        ) : (
          <div className="space-y-2">
            {locations.map((location) => (
              <div 
                key={location.id}
                className={`flex items-center justify-between p-3 rounded-lg border transition-colors cursor-pointer ${
                  selectedLocationId === location.id
                    ? 'bg-primary/10 border-primary'
                    : 'bg-background/30 border-transparent hover:bg-background/50'
                }`}
                onClick={() => onSelectLocation(location.latitude, location.longitude)}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-rose-500/20 flex items-center justify-center">
                    <MapPin className="w-4 h-4 text-rose-400" />
                  </div>
                  <div>
                    <div className="font-medium text-sm">{location.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
                    </div>
                    {location.notes && (
                      <div className="text-xs text-muted-foreground mt-0.5 truncate max-w-[200px]">
                        {location.notes}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">
                    {formatDate(location.createdAt)}
                  </Badge>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button 
                        size="icon" 
                        variant="ghost" 
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="bg-slate-900 border-slate-700">
                      <AlertDialogHeader>
                        <AlertDialogTitle>Удалить локацию?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Локация &quot;{location.name}&quot; будет удалена безвозвратно.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Отмена</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => onRemoveLocation(location.id)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Удалить
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            ))}
          </div>
        )}
        
        {currentLocation && (
          <Button
            variant="outline"
            size="sm"
            className="w-full mt-3"
            onClick={() => onSelectLocation(currentLocation.latitude, currentLocation.longitude)}
          >
            <Navigation className="w-4 h-4 mr-2" />
            Использовать текущее местоположение
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
