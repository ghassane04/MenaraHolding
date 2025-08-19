import { useState, useEffect } from 'react';
import { Collaborator, Module, Notification } from '../types';

// Fonction utilitaire pour obtenir le token d'authentification
const getAuthToken = () => {
  const user = localStorage.getItem('notifyhub_user');
  if (user) {
    const userData = JSON.parse(user);
    return userData.token;
  }
  return null;
};

// Fonction utilitaire pour faire des appels API authentifiés
const apiCall = async (url: string, options: RequestInit = {}) => {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
    ...options.headers,
  };

  console.log('Appel API vers:', url);
  console.log('Headers:', headers);
  if (options.body) {
    console.log('Body:', options.body);
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  console.log('Status:', response.status);
  console.log('Response headers:', response.headers);

  if (!response.ok) {
    let errorMessage = `Erreur HTTP: ${response.status}`;
    try {
      const errorData = await response.json();
      errorMessage = errorData?.message || errorMessage;
      console.error('Erreur détaillée:', errorData);
    } catch (e) {
      const errorText = await response.text();
      console.error('Erreur texte:', errorText);
      errorMessage = errorText || errorMessage;
    }
    throw new Error(errorMessage);
  }

  try {
    const data = await response.json();
    console.log('Données reçues:', data);
    return data;
  } catch (e) {
    console.error('Erreur parsing JSON:', e);
    throw new Error('Réponse invalide du serveur');
  }
};

export const useCollaborators = () => {
  const [collaborators, setCollaborators] = useState<Collaborator[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mapBackendCollaboratorToFrontend = (c: any): Collaborator => ({
    id: c.id.toString(),
    name: c.name,
    primaryEmail: c.primaryEmail,
    secondaryEmail: c.secondaryEmail || undefined,
    phoneNumber: c.phoneNumber || undefined,
    modules: (c.modules || []).map((m: any) => m.id.toString()),
    isActive: c.isActive,
    createdAt: c.createdAt ? new Date(c.createdAt) : new Date()
  });

  const loadCollaborators = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await apiCall('http://localhost:8080/api/collaborators');
      setCollaborators(data.map(mapBackendCollaboratorToFrontend));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du chargement des collaborateurs');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCollaborators();
  }, []);

  const addCollaborator = async (collaborator: Omit<Collaborator, 'id' | 'createdAt'>) => {
    try {
      setIsLoading(true);
      setError(null);
      const payload = {
        name: collaborator.name,
        primaryEmail: collaborator.primaryEmail,
        secondaryEmail: collaborator.secondaryEmail || null,
        phoneNumber: collaborator.phoneNumber || null,
        department: null,
        isActive: collaborator.isActive,
        moduleIds: collaborator.modules.map(id => Number(id))
      };
      const created = await apiCall('http://localhost:8080/api/collaborators', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      const newCollab = mapBackendCollaboratorToFrontend(created);
      setCollaborators(prev => [...prev, newCollab]);
      return newCollab;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erreur lors de la création du collaborateur';
      setError(msg);
      throw new Error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const updateCollaborator = async (id: string, updates: Partial<Collaborator>) => {
    try {
      setIsLoading(true);
      setError(null);
      const payload = {
        name: updates.name,
        primaryEmail: updates.primaryEmail,
        secondaryEmail: updates.secondaryEmail || null,
        phoneNumber: updates.phoneNumber || null,
        department: null,
        isActive: updates.isActive,
        moduleIds: (updates.modules || []).map(id => Number(id))
      };
      const updated = await apiCall(`http://localhost:8080/api/collaborators/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      const mapped = mapBackendCollaboratorToFrontend(updated);
      setCollaborators(prev => prev.map(c => (c.id === id ? mapped : c)));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erreur lors de la mise à jour du collaborateur';
      setError(msg);
      throw new Error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const deleteCollaborator = async (id: string) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await fetch(`http://localhost:8080/api/collaborators/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getAuthToken()}`
        }
      });
      if (!response.ok && response.status !== 204) {
        throw new Error('Erreur lors de la suppression');
      }
      setCollaborators(prev => prev.filter(c => c.id !== id));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erreur lors de la suppression du collaborateur';
      setError(msg);
      throw new Error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    collaborators,
    isLoading,
    error,
    addCollaborator,
    updateCollaborator,
    deleteCollaborator,
    loadCollaborators
  };
};

export const useModules = () => {
  const [modules, setModules] = useState<Module[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Charger les modules depuis le backend
  const loadModules = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await apiCall('http://localhost:8080/api/modules');
      
      // Convertir les données du backend vers le format frontend
      const convertedModules: Module[] = data.map((module: any) => ({
        id: module.id.toString(),
        name: module.name,
        description: module.description || '',
        color: module.color || '#3B82F6',
        isActive: true
      }));
      
      setModules(convertedModules);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du chargement des catégories');
      console.error('Erreur lors du chargement des modules:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Charger les modules au montage du composant
  useEffect(() => {
    loadModules();
  }, []);

  const addModule = async (module: Omit<Module, 'id'>) => {
    try {
      setIsLoading(true);
      setError(null);
      
      const moduleData = {
        name: module.name,
        description: module.description,
        color: module.color,
        icon: 'layers', // Icône par défaut
        collaboratorIds: [] // Pas de collaborateurs par défaut
      };

      console.log('Envoi des données:', moduleData); // Debug

      const createdModule = await apiCall('http://localhost:8080/api/modules', {
        method: 'POST',
        body: JSON.stringify(moduleData)
      });

      console.log('Réponse du backend:', createdModule); // Debug

      // Convertir la réponse du backend vers le format frontend
      const newModule: Module = {
        id: createdModule.id.toString(),
        name: createdModule.name,
        description: createdModule.description || '',
        color: createdModule.color || '#3B82F6',
        isActive: true
      };
      
      setModules(prev => [...prev, newModule]);
      return newModule;
    } catch (err) {
      console.error('Erreur détaillée:', err); // Debug
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors de la création de la catégorie';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const updateModule = async (id: string, updates: Partial<Module>) => {
    try {
      setIsLoading(true);
      setError(null);
      
      const moduleData = {
        name: updates.name,
        description: updates.description,
        color: updates.color,
        icon: 'layers', // Icône par défaut
        collaboratorIds: [] // Pas de collaborateurs par défaut
      };

      await apiCall(`http://localhost:8080/api/modules/${id}`, {
        method: 'PUT',
        body: JSON.stringify(moduleData)
      });
      
      setModules(prev => 
        prev.map(module => 
          module.id === id ? { ...module, ...updates } : module
        )
      );
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors de la mise à jour de la catégorie';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const deleteModule = async (id: string) => {
    try {
      setIsLoading(true);
      setError(null);
  
      const response = await fetch(`http://localhost:8080/api/modules/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getAuthToken()}`
        }
      });
  
      if (!response.ok && response.status !== 204) {
        throw new Error('Erreur lors de la suppression');
      }
  
      setModules(prev => prev.filter(module => module.id !== id));
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors de la suppression de la catégorie';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    modules,
    isLoading,
    error,
    addModule,
    updateModule,
    deleteModule,
    loadModules
  };
};

export const useNotifications = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mapBackendToFrontend = (n: any): Notification => {
    const statusMap: Record<string, Notification['status']> = {
      DRAFT: 'draft',
      ACTIVE: 'scheduled',
      COMPLETED: 'sent',
      PAUSED: 'scheduled'
    };

    const freqToScheduled: Record<string, Notification['scheduledType']> = {
      ONCE: 'immediate',
      DAILY: 'daily',
      WEEKLY: 'weekly',
      MONTHLY: 'monthly'
    };

    const recipients: string[] = [];
    if (n.targetCollaborators && Array.isArray(n.targetCollaborators)) {
      recipients.push(...n.targetCollaborators.map((c: any) => c.id.toString()));
    }
    if (n.singleCollaborator) {
      recipients.push(n.singleCollaborator.id.toString());
    }

    const modules: string[] = n.module ? [n.module.id.toString()] : [];

    return {
      id: n.id.toString(),
      title: n.title,
      content: n.content,
      recipients,
      modules,
      scheduledType: freqToScheduled[n.frequency] || 'immediate',
      scheduledDay: undefined,
      scheduledTime: undefined,
      status: statusMap[n.status] || 'draft',
      createdAt: n.createdAt ? new Date(n.createdAt) : new Date(),
      sentAt: n.lastSent ? new Date(n.lastSent) : undefined
    };
  };

  const loadNotifications = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await apiCall('http://localhost:8080/api/notifications');
      setNotifications(data.map(mapBackendToFrontend));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du chargement des notifications');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const addNotification = async (notification: Omit<Notification, 'id' | 'createdAt' | 'status'>) => {
    try {
      setIsLoading(true);
      setError(null);

      // Mapping vers backend
      const scheduledToFreq: Record<Notification['scheduledType'], string> = {
        immediate: 'ONCE',
        daily: 'DAILY',
        weekly: 'WEEKLY',
        monthly: 'MONTHLY'
      };

      let targetType: 'ALL' | 'SPECIFIC' | 'SINGLE' = 'ALL';
      let targetCollaborators: number[] | undefined = undefined;
      let singleCollaborator: number | undefined = undefined;

      if (notification.recipients.length === 1) {
        targetType = 'SINGLE';
        singleCollaborator = Number(notification.recipients[0]);
      } else if (notification.recipients.length > 1) {
        targetType = 'SPECIFIC';
        targetCollaborators = notification.recipients.map((id) => Number(id));
      } else {
        targetType = 'ALL';
      }

      const payload = {
        title: notification.title,
        content: notification.content,
        moduleId: notification.modules[0] ? Number(notification.modules[0]) : null,
        targetType,
        targetCollaborators,
        singleCollaborator,
        emailType: 'PRIMARY',
        frequency: scheduledToFreq[notification.scheduledType],
        priority: 'MEDIUM',
        status: 'ACTIVE',
        sendNow: notification.scheduledType === 'immediate'
      } as any;

      const created = await apiCall('http://localhost:8080/api/notifications', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      const mapped = mapBackendToFrontend(created);
      setNotifications((prev) => [...prev, mapped]);
      
      // Recharger les données pour s'assurer de la synchronisation
      setTimeout(() => {
        loadNotifications();
      }, 100);
      
      return mapped;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erreur lors de la création de la notification';
      setError(msg);
      throw new Error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const updateNotification = async (id: string, updates: Partial<Notification>) => {
    try {
      setIsLoading(true);
      setError(null);

      const scheduledToFreq: Record<Notification['scheduledType'], string> = {
        immediate: 'ONCE',
        daily: 'DAILY',
        weekly: 'WEEKLY',
        monthly: 'MONTHLY'
      };

      let targetType: 'ALL' | 'SPECIFIC' | 'SINGLE' | undefined = undefined;
      let targetCollaborators: number[] | undefined = undefined;
      let singleCollaborator: number | undefined = undefined;

      if (updates.recipients) {
        if (updates.recipients.length === 1) {
          targetType = 'SINGLE';
          singleCollaborator = Number(updates.recipients[0]);
        } else if (updates.recipients.length > 1) {
          targetType = 'SPECIFIC';
          targetCollaborators = updates.recipients.map((id) => Number(id));
        } else {
          targetType = 'ALL';
        }
      }

      const payload: any = {
        title: updates.title,
        content: updates.content,
        moduleId: updates.modules && updates.modules[0] ? Number(updates.modules[0]) : undefined,
        targetType,
        targetCollaborators,
        singleCollaborator,
        emailType: updates ? 'PRIMARY' : undefined,
        frequency: updates.scheduledType ? scheduledToFreq[updates.scheduledType] : 'ONCE',
        priority: 'MEDIUM',
        status: 'ACTIVE',
        sendNow: updates.scheduledType === 'immediate'
      };

      const updated = await apiCall(`http://localhost:8080/api/notifications/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      const mapped = mapBackendToFrontend(updated);
      setNotifications((prev) => prev.map((n) => (n.id === id ? mapped : n)));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erreur lors de la mise à jour de la notification';
      setError(msg);
      throw new Error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const deleteNotification = async (id: string) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await fetch(`http://localhost:8080/api/notifications/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getAuthToken()}`
        }
      });
      if (!response.ok && response.status !== 204) {
        throw new Error('Erreur lors de la suppression');
      }
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erreur lors de la suppression de la notification';
      setError(msg);
      throw new Error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    notifications,
    isLoading,
    error,
    addNotification,
    updateNotification,
    deleteNotification,
    loadNotifications
  };
};