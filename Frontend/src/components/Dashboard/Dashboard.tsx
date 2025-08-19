import React, { useEffect } from 'react';
import { 
  Users, 
  Bell, 
  CheckCircle, 
  Clock,
  TrendingUp,
  Layers
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { useCollaborators, useNotifications, useModules } from '../../hooks/useData';

export const Dashboard: React.FC = () => {
  const { collaborators, loadCollaborators } = useCollaborators();
  const { notifications, loadNotifications } = useNotifications();
  const { modules, loadModules } = useModules();

  // Recharger les données périodiquement pour s'assurer qu'elles sont à jour
  useEffect(() => {
    const interval = setInterval(() => {
      loadCollaborators();
      loadNotifications();
      loadModules();
    }, 30000); // Recharger toutes les 30 secondes

    return () => clearInterval(interval);
  }, [loadCollaborators, loadNotifications, loadModules]);

  const activeCollaborators = collaborators.filter(c => c.isActive).length;
  const scheduledNotifications = notifications.filter(n => n.status === 'scheduled').length;
  const sentNotifications = notifications.filter(n => n.status === 'sent').length;
  const activeModules = modules.filter(m => m.isActive).length;

  const stats = [
    {
      title: 'Collaborateurs actifs',
      value: activeCollaborators,
      total: collaborators.length,
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      title: 'Notifications programmées',
      value: scheduledNotifications,
      icon: Clock,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100'
    },
    {
      title: 'Notifications envoyées',
      value: sentNotifications,
      icon: CheckCircle,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      title: 'Catégories actives',
      value: activeModules,
      total: modules.length,
      icon: Layers,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    }
  ];

  const recentNotifications = notifications
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Tableau de bord</h1>
        <p className="text-gray-600 mt-2">
          Vue d'ensemble de votre système de notifications
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      {stat.title}
                    </p>
                    <div className="flex items-baseline space-x-2">
                      <p className="text-2xl font-bold text-gray-900">
                        {stat.value}
                      </p>
                      {stat.total && (
                        <p className="text-sm text-gray-500">
                          / {stat.total}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className={`p-3 rounded-full ${stat.bgColor}`}>
                    <Icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Notifications */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Bell className="h-5 w-5" />
              <span>Notifications récentes</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentNotifications.length > 0 ? (
                recentNotifications.map((notification) => (
                  <div key={notification.id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                    <div className={`p-2 rounded-full ${
                      notification.status === 'sent' ? 'bg-green-100' :
                      notification.status === 'scheduled' ? 'bg-orange-100' :
                      'bg-gray-100'
                    }`}>
                      {notification.status === 'sent' ? (
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      ) : notification.status === 'scheduled' ? (
                        <Clock className="h-4 w-4 text-orange-600" />
                      ) : (
                        <Bell className="h-4 w-4 text-gray-600" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {notification.title}
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(notification.createdAt).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center py-4">
                  Aucune notification récente
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Active Modules */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Layers className="h-5 w-5" />
              <span>Catégories actives</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {modules.filter(m => m.isActive).map((module) => (
                <div key={module.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  <div 
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: module.color }}
                  />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">
                      {module.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {module.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};