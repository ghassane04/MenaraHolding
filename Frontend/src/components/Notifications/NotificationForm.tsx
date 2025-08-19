import React, { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Checkbox } from '../ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter 
} from '../ui/dialog';
import { Notification } from '../../types';
import { useCollaborators, useModules } from '../../hooks/useData';

interface NotificationFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (notification: Omit<Notification, 'id' | 'createdAt' | 'status'>) => void;
  notification?: Notification;
  isLoading: boolean;
}

export const NotificationForm: React.FC<NotificationFormProps> = ({
  isOpen,
  onClose,
  onSubmit,
  notification,
  isLoading
}) => {
  const { collaborators } = useCollaborators();
  const { modules } = useModules();
  const isReadOnly = notification?.status === 'sent';
  
  const [formData, setFormData] = useState({
    title: notification?.title || '',
    content: notification?.content || '',
    recipients: notification?.recipients || [],
    modules: notification?.modules || [],
    scheduledType: notification?.scheduledType || 'immediate' as const,
    scheduledTime: notification?.scheduledTime || '09:00',
    scheduledDay: notification?.scheduledDay || 1
  });

  const activeCollaborators = collaborators.filter(c => c.isActive);
  const activeModules = modules.filter(m => m.isActive);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) return;
    onSubmit(formData);
  };

  const handleClose = () => {
    setFormData({
      title: '',
      content: '',
      recipients: [],
      modules: [],
      scheduledType: 'immediate',
      scheduledTime: '09:00',
      scheduledDay: 1
    });
    onClose();
  };

  const handleRecipientToggle = (collaboratorId: string) => {
    setFormData(prev => ({
      ...prev,
      recipients: prev.recipients.includes(collaboratorId)
        ? prev.recipients.filter(id => id !== collaboratorId)
        : [...prev.recipients, collaboratorId]
    }));
  };

  const handleModuleToggle = (moduleId: string) => {
    setFormData(prev => ({
      ...prev,
      modules: prev.modules.includes(moduleId)
        ? prev.modules.filter(id => id !== moduleId)
        : [...prev.modules, moduleId]
    }));
  };

  const handleSelectByModule = (moduleId: string) => {
    const collaboratorsInModule = activeCollaborators
      .filter(c => c.modules.includes(moduleId))
      .map(c => c.id);
    
    setFormData(prev => ({
      ...prev,
      recipients: [...new Set([...prev.recipients, ...collaboratorsInModule])]
    }));
  };

  const handleSelectAllCollaborators = () => {
    setFormData(prev => ({
      ...prev,
      recipients: activeCollaborators.map(c => c.id)
    }));
  };

  const handleUnselectAllCollaborators = () => {
    setFormData(prev => ({
      ...prev,
      recipients: []
    }));
  };

  const getCollaboratorName = (id: string) => {
    return collaborators.find(c => c.id === id)?.name || 'Inconnu';
  };

  const getModuleName = (id: string) => {
    return modules.find(m => m.id === id)?.name || 'Inconnu';
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {notification ? 'Modifier la notification' : 'Nouvelle notification'}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Titre</label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Titre de la notification"
                required
                disabled={isReadOnly}
              />
            </div>

            <div>
              <label className="text-sm font-medium">Contenu</label>
              <Textarea
                value={formData.content}
                onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                placeholder="Contenu de la notification..."
                rows={4}
                required
                disabled={isReadOnly}
              />
            </div>
          </div>

          {/* Scheduling */}
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Type d'envoi</label>
              <Select 
                value={formData.scheduledType} 
                onValueChange={(value: any) => setFormData(prev => ({ ...prev, scheduledType: value }))}
                disabled={isReadOnly}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="immediate">Envoi immédiat</SelectItem>
                  <SelectItem value="daily">Quotidien</SelectItem>
                  <SelectItem value="weekly">Hebdomadaire</SelectItem>
                  <SelectItem value="monthly">Mensuel</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {formData.scheduledType !== 'immediate' && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Heure</label>
                  <Input
                    type="time"
                    value={formData.scheduledTime}
                    onChange={(e) => setFormData(prev => ({ ...prev, scheduledTime: e.target.value }))}
                    disabled={isReadOnly}
                  />
                </div>
                
                {(formData.scheduledType === 'weekly' || formData.scheduledType === 'monthly') && (
                  <div>
                    <label className="text-sm font-medium">
                      {formData.scheduledType === 'weekly' ? 'Jour de la semaine' : 'Jour du mois'}
                    </label>
                    <Select 
                      value={formData.scheduledDay.toString()} 
                      onValueChange={(value) => setFormData(prev => ({ ...prev, scheduledDay: parseInt(value) }))}
                      disabled={isReadOnly}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {formData.scheduledType === 'weekly' ? (
                          <>
                            <SelectItem value="0">Dimanche</SelectItem>
                            <SelectItem value="1">Lundi</SelectItem>
                            <SelectItem value="2">Mardi</SelectItem>
                            <SelectItem value="3">Mercredi</SelectItem>
                            <SelectItem value="4">Jeudi</SelectItem>
                            <SelectItem value="5">Vendredi</SelectItem>
                            <SelectItem value="6">Samedi</SelectItem>
                          </>
                        ) : (
                          Array.from({ length: 31 }, (_, i) => (
                            <SelectItem key={i + 1} value={(i + 1).toString()}>
                              {i + 1}
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Module Selection (single-choice) */}
          <div>
            <label className="text-sm font-medium mb-3 block">Module concerné</label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
              <div className="md:col-span-2">
                <Select 
                  value={formData.modules[0] || ''}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, modules: value ? [value] : [] }))}
                  disabled={isReadOnly}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choisir un module" />
                  </SelectTrigger>
                  <SelectContent>
                    {activeModules.map((module) => (
                      <SelectItem key={module.id} value={module.id}>
                        <div className="flex items-center space-x-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: module.color }} />
                          <span>{module.name}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={!formData.modules[0] || isReadOnly}
                  onClick={() => formData.modules[0] && handleSelectByModule(formData.modules[0])}
                >
                  Sélectionner tous du module
                </Button>
              </div>
            </div>
          </div>

          {/* Recipients Selection */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-medium">
                Destinataires ({formData.recipients.length} sélectionné(s))
              </label>
              <div className="flex gap-2">
                <Button type="button" variant="outline" size="sm" onClick={handleSelectAllCollaborators}>
                  Tout sélectionner
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={handleUnselectAllCollaborators}>
                  Tout désélectionner
                </Button>
              </div>
            </div>
            <div className="space-y-2 max-h-40 overflow-y-auto border rounded-md p-3">
              {activeCollaborators.map((collaborator) => (
                <div key={collaborator.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={`collaborator-${collaborator.id}`}
                    checked={formData.recipients.includes(collaborator.id)}
                    onCheckedChange={() => handleRecipientToggle(collaborator.id)}
                    disabled={isReadOnly}
                  />
                  <label htmlFor={`collaborator-${collaborator.id}`} className="text-sm flex-1">
                    <div className="flex justify-between">
                      <span>{collaborator.name}</span>
                      <span className="text-gray-500 text-xs">{collaborator.primaryEmail}</span>
                    </div>
                  </label>
                </div>
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              Annuler
            </Button>
            <Button type="submit" disabled={isReadOnly || isLoading || formData.recipients.length === 0}>
              {isLoading ? 'Enregistrement...' : 'Enregistrer'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};