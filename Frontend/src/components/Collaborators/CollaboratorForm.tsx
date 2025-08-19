import React, { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Checkbox } from '../ui/checkbox';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter 
} from '../ui/dialog';
import { Collaborator, Module } from '../../types';
import { useModules } from '../../hooks/useData';

interface CollaboratorFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (collaborator: Omit<Collaborator, 'id' | 'createdAt'>) => void;
  collaborator?: Collaborator;
  isLoading: boolean;
}

export const CollaboratorForm: React.FC<CollaboratorFormProps> = ({
  isOpen,
  onClose,
  onSubmit,
  collaborator,
  isLoading
}) => {
  const { modules } = useModules();
  const [formData, setFormData] = useState({
    name: collaborator?.name || '',
    primaryEmail: collaborator?.primaryEmail || '',
    secondaryEmail: collaborator?.secondaryEmail || '',
    phoneNumber: collaborator?.phoneNumber || '',
    modules: collaborator?.modules || [],
    isActive: collaborator?.isActive ?? true
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleModuleToggle = (moduleId: string) => {
    setFormData(prev => ({
      ...prev,
      modules: prev.modules.includes(moduleId)
        ? prev.modules.filter(id => id !== moduleId)
        : [...prev.modules, moduleId]
    }));
  };

  const handleClose = () => {
    setFormData({
      name: '',
      primaryEmail: '',
      secondaryEmail: '',
      modules: [],
      isActive: true
    });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {collaborator ? 'Modifier le collaborateur' : 'Nouveau collaborateur'}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium">Nom complet</label>
            <Input
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="Jean Dupont"
              required
            />
          </div>

          <div>
            <label className="text-sm font-medium">Email principal</label>
            <Input
              type="email"
              value={formData.primaryEmail}
              onChange={(e) => setFormData(prev => ({ ...prev, primaryEmail: e.target.value }))}
              placeholder="jean.dupont@company.com"
              required
            />
          </div>

          <div>
            <label className="text-sm font-medium">Email secondaire (optionnel)</label>
            <Input
              type="email"
              value={formData.secondaryEmail}
              onChange={(e) => setFormData(prev => ({ ...prev, secondaryEmail: e.target.value }))}
              placeholder="jean.dupont@gmail.com"
            />
          </div>

          <div>
            <label className="text-sm font-medium">Numéro de téléphone</label>
            <Input
              type="tel"
              value={formData.phoneNumber}
              onChange={(e) => setFormData(prev => ({ ...prev, phoneNumber: e.target.value }))}
              placeholder="+212 6xx-xx-xx-xx"
            />
          </div>

          <div>
            <label className="text-sm font-medium mb-3 block">Catégories assignées</label>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {modules.filter(m => m.isActive).map((module) => (
                <div key={module.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={module.id}
                    checked={formData.modules.includes(module.id)}
                    onCheckedChange={() => handleModuleToggle(module.id)}
                  />
                  <label htmlFor={module.id} className="text-sm flex items-center space-x-2">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: module.color }}
                    />
                    <span>{module.name}</span>
                  </label>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="isActive"
              checked={formData.isActive}
              onCheckedChange={(checked) => 
                setFormData(prev => ({ ...prev, isActive: checked as boolean }))
              }
            />
            <label htmlFor="isActive" className="text-sm">
              Collaborateur actif
            </label>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              Annuler
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Enregistrement...' : 'Enregistrer'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};