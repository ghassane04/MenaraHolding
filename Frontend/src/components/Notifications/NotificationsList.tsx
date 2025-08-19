import React, { useState } from 'react';
import { Plus, Edit, Trash2, Bell, Clock, CheckCircle, Users, Calendar } from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { NotificationForm } from './NotificationForm';
import { useNotifications, useCollaborators, useModules } from '../../hooks/useData';
import { Notification } from '../../types';

export const NotificationsList: React.FC = () => {
  const { notifications, isLoading, addNotification, updateNotification, deleteNotification } = useNotifications();
  const { collaborators } = useCollaborators();
  const { modules } = useModules();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingNotification, setEditingNotification] = useState<Notification | undefined>();

  const filteredNotifications = notifications.filter(notification => {
    const matchesSearch = notification.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         notification.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || notification.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleSubmit = async (notificationData: Omit<Notification, 'id' | 'createdAt' | 'status'>) => {
    if (editingNotification) {
      await updateNotification(editingNotification.id, notificationData);
    } else {
      await addNotification(notificationData);
    }
    setIsFormOpen(false);
    setEditingNotification(undefined);
  };

  const handleEdit = (notification: Notification) => {
    if (notification.status === 'sent') {
      alert("Une notification envoyée ne peut pas être modifiée.");
      return;
    }
    setEditingNotification(notification);
    setIsFormOpen(true);
  };

  const handleDelete = async (n: Notification) => {
    if (n.status === 'sent') {
      alert("Une notification envoyée ne peut pas être supprimée.");
      return;
    }
    if (confirm('Êtes-vous sûr de vouloir supprimer cette notification ?')) {
      await deleteNotification(n.id);
    }
  };

  const getCollaboratorName = (id: string) => {
    return collaborators.find(c => c.id === id)?.name || 'Inconnu';
  };

  const getModuleName = (id: string) => {
    return modules.find(m => m.id === id)?.name || 'Inconnu';
  };

  const getModuleColor = (id: string) => {
    return modules.find(m => m.id === id)?.color || '#gray';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'sent':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'scheduled':
        return <Clock className="h-4 w-4 text-orange-600" />;
      case 'failed':
        return <Bell className="h-4 w-4 text-red-600" />;
      default:
        return <Bell className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'sent':
        return <Badge variant="success">Envoyée</Badge>;
      case 'scheduled':
        return <Badge variant="warning">Programmée</Badge>;
      case 'failed':
        return <Badge variant="destructive">Échec</Badge>;
      default:
        return <Badge variant="secondary">Brouillon</Badge>;
    }
  };

  const getScheduleText = (notification: Notification) => {
    switch (notification.scheduledType) {
      case 'immediate':
        return 'Envoi immédiat';
      case 'daily':
        return `Quotidien à ${notification.scheduledTime}`;
      case 'weekly':
        const days = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
        return `Hebdomadaire le ${days[notification.scheduledDay || 0]} à ${notification.scheduledTime}`;
      case 'monthly':
        return `Mensuel le ${notification.scheduledDay} à ${notification.scheduledTime}`;
      default:
        return 'Non programmé';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
          <p className="text-gray-600 mt-2">
            Gérez vos notifications et campagnes d'emailing
          </p>
        </div>
        <Button onClick={() => setIsFormOpen(true)} className="bg-purple-500 hover:bg-purple-600">
          <Plus className="mr-2 h-4 w-4" />
          Nouvelle notification
        </Button>
      </div>

      {/* Filters */}
      <div className="flex items-center space-x-4">
        <div className="flex-1">
          <Input
            placeholder="Rechercher par titre ou contenu..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-md"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les statuts</SelectItem>
            <SelectItem value="draft">Brouillon</SelectItem>
            <SelectItem value="scheduled">Programmées</SelectItem>
            <SelectItem value="sent">Envoyées</SelectItem>
            <SelectItem value="failed">Échec</SelectItem>
          </SelectContent>
        </Select>
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <Bell className="h-4 w-4" />
          <span>{filteredNotifications.length} notification(s)</span>
        </div>
      </div>

      {/* Notifications List */}
      <div className="space-y-4">
        {filteredNotifications.map((notification) => {
          const isSent = notification.status === 'sent';
          return (
          <Card key={notification.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3 flex-1">
                  <div className="mt-1">
                    {getStatusIcon(notification.status)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-3 mb-2">
                      <CardTitle className="text-lg truncate">{notification.title}</CardTitle>
                      {getStatusBadge(notification.status)}
                    </div>
                    <p className="text-sm text-gray-600 line-clamp-2 mb-3">
                      {notification.content}
                    </p>
                    
                    {/* Schedule Info */}
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      <div className="flex items-center space-x-1">
                        <Calendar className="h-3 w-3" />
                        <span>{getScheduleText(notification)}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Users className="h-3 w-3" />
                        <span>{notification.recipients.length} destinataire(s)</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex space-x-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleEdit(notification)}
                    className="h-8 w-8"
                    disabled={isSent}
                    title={isSent ? "Impossible de modifier une notification envoyée" : undefined}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(notification)}
                    className="h-8 w-8 text-red-600 hover:text-red-700"
                    disabled={isSent}
                    title={isSent ? "Impossible de supprimer une notification envoyée" : undefined}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Modules */}
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Modules:</p>
                  <div className="flex flex-wrap gap-1">
                    {notification.modules.length > 0 ? (
                      notification.modules.map((moduleId) => (
                        <Badge 
                          key={moduleId} 
                          variant="outline"
                          className="text-xs"
                          style={{ 
                            borderColor: getModuleColor(moduleId),
                            color: getModuleColor(moduleId)
                          }}
                        >
                          {getModuleName(moduleId)}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-xs text-gray-500">Aucun module</span>
                    )}
                  </div>
                </div>

                {/* Recipients */}
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Destinataires:</p>
                  <div className="text-xs text-gray-600">
                    {notification.recipients.slice(0, 3).map((recipientId, index) => (
                      <span key={recipientId}>
                        {getCollaboratorName(recipientId)}
                        {index < Math.min(notification.recipients.length, 3) - 1 && ', '}
                      </span>
                    ))}
                    {notification.recipients.length > 3 && (
                      <span className="text-gray-500">
                        {' '}et {notification.recipients.length - 3} autre(s)
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Dates */}
              <div className="flex justify-between items-center mt-4 pt-3 border-t text-xs text-gray-500">
                <span>
                  Créée le {new Date(notification.createdAt).toLocaleDateString('fr-FR')}
                </span>
                {notification.sentAt && (
                  <span>
                    Envoyée le {new Date(notification.sentAt).toLocaleDateString('fr-FR')}
                  </span>
                )}
              </div>
            </CardContent>
          </Card>
          );
        })}
      </div>

      {filteredNotifications.length === 0 && (
        <div className="text-center py-12">
          <Bell className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">Aucune notification</h3>
          <p className="mt-1 text-sm text-gray-500">
            {searchTerm || statusFilter !== 'all' 
              ? 'Aucune notification ne correspond à vos critères.' 
              : 'Commencez par créer une nouvelle notification.'}
          </p>
        </div>
      )}

      {/* Form Modal */}
      <NotificationForm
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingNotification(undefined);
        }}
        onSubmit={handleSubmit}
        notification={editingNotification}
        isLoading={isLoading}
      />
    </div>
  );
};