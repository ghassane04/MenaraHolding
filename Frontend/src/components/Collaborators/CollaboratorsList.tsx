import React, { useState } from 'react';
import { Plus, Edit, Trash2, Mail, Users } from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { CollaboratorForm } from './CollaboratorForm';
import { useCollaborators, useModules } from '../../hooks/useData';
import { Collaborator } from '../../types';

export const CollaboratorsList: React.FC = () => {
  const { collaborators, isLoading, addCollaborator, updateCollaborator, deleteCollaborator } = useCollaborators();
  const { modules } = useModules();
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCollaborator, setEditingCollaborator] = useState<Collaborator | undefined>();

  const filteredCollaborators = collaborators.filter(collaborator =>
    collaborator.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    collaborator.primaryEmail.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = async (collaboratorData: Omit<Collaborator, 'id' | 'createdAt'>) => {
    if (editingCollaborator) {
      await updateCollaborator(editingCollaborator.id, collaboratorData);
    } else {
      await addCollaborator(collaboratorData);
    }
    setIsFormOpen(false);
    setEditingCollaborator(undefined);
  };

  const handleEdit = (collaborator: Collaborator) => {
    setEditingCollaborator(collaborator);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce collaborateur ?')) {
      await deleteCollaborator(id);
    }
  };

  const getModuleName = (moduleId: string) => {
    return modules.find(m => m.id === moduleId)?.name || 'Catégorie inconnue';
  };

  const getModuleColor = (moduleId: string) => {
    return modules.find(m => m.id === moduleId)?.color || '#gray';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Collaborateurs</h1>
          <p className="text-gray-600 mt-2">
            Gérez vos collaborateurs et leurs modules assignés
          </p>
        </div>
        <Button onClick={() => setIsFormOpen(true)} className="bg-purple-500 hover:bg-purple-600">
          <Plus className="mr-2 h-4 w-4" />
          Nouveau collaborateur
        </Button>
      </div>

      {/* Search */}
      <div className="flex items-center space-x-4">
        <div className="flex-1">
          <Input
            placeholder="Rechercher par nom ou email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-md"
          />
        </div>
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <Users className="h-4 w-4" />
          <span>{filteredCollaborators.length} collaborateur(s)</span>
        </div>
      </div>

      {/* Collaborators Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCollaborators.map((collaborator) => (
          <Card key={collaborator.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg">{collaborator.name}</CardTitle>
                  <div className="flex items-center space-x-2 mt-1">
                    <Badge variant={collaborator.isActive ? "success" : "secondary"}>
                      {collaborator.isActive ? 'Actif' : 'Inactif'}
                    </Badge>
                  </div>
                </div>
                <div className="flex space-x-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleEdit(collaborator)}
                    className="h-8 w-8"
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(collaborator.id)}
                    className="h-8 w-8 text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {/* Emails */}
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm">
                  <Mail className="h-4 w-4 text-gray-400" />
                  <span className="text-gray-900">{collaborator.primaryEmail}</span>
                </div>
                {collaborator.secondaryEmail && (
                  <div className="flex items-center space-x-2 text-sm">
                    <Mail className="h-4 w-4 text-gray-400" />
                    <span className="text-gray-600">{collaborator.secondaryEmail}</span>
                  </div>
                )}
              </div>

              {/* Modules */}
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Catégories assignées:</p>
                <div className="flex flex-wrap gap-1">
                  {collaborator.modules.length > 0 ? (
                    collaborator.modules.map((moduleId) => (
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
                    <span className="text-xs text-gray-500">Aucune catégorie assignée</span>
                  )}
                </div>
              </div>

              {/* Created date */}
              <div className="text-xs text-gray-500 pt-2 border-t">
                Créé le {new Date(collaborator.createdAt).toLocaleDateString('fr-FR')}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredCollaborators.length === 0 && (
        <div className="text-center py-12">
          <Users className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">Aucun collaborateur</h3>
          <p className="mt-1 text-sm text-gray-500">
            {searchTerm ? 'Aucun collaborateur ne correspond à votre recherche.' : 'Commencez par ajouter un nouveau collaborateur.'}
          </p>
        </div>
      )}

      {/* Form Modal */}
      <CollaboratorForm
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingCollaborator(undefined);
        }}
        onSubmit={handleSubmit}
        collaborator={editingCollaborator}
        isLoading={isLoading}
      />
    </div>
  );
};