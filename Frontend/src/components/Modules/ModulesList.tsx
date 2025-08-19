import React, { useState } from 'react';
import { Plus, Edit, Trash2, Layers, Users, AlertCircle } from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { ModuleForm } from './ModuleForm';
import { useModules, useCollaborators } from '../../hooks/useData';
import { Module } from '../../types';

export const ModulesList: React.FC = () => {
  const { modules, isLoading, error, addModule, updateModule, deleteModule } = useModules();
  const { collaborators } = useCollaborators();
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingModule, setEditingModule] = useState<Module | undefined>();
  const [operationError, setOperationError] = useState<string | null>(null);

  const filteredModules = modules.filter(module =>
    module.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    module.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = async (moduleData: Omit<Module, 'id'>) => {
    try {
      setOperationError(null);
      if (editingModule) {
        await updateModule(editingModule.id, moduleData);
      } else {
        await addModule(moduleData);
      }
      setIsFormOpen(false);
      setEditingModule(undefined);
    } catch (err) {
      setOperationError(err instanceof Error ? err.message : 'Une erreur est survenue');
    }
  };

  const handleEdit = (module: Module) => {
    setEditingModule(module);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    try {
      setOperationError(null);
      const collaboratorsUsingModule = collaborators.filter(c => c.modules.includes(id));
      
      if (collaboratorsUsingModule.length > 0) {
        setOperationError(`Impossible de supprimer cette catégorie. Elle est utilisée par ${collaboratorsUsingModule.length} collaborateur(s).`);
        return;
      }

      if (confirm('Êtes-vous sûr de vouloir supprimer cette catégorie ?')) {
        await deleteModule(id);
      }
    } catch (err) {
      setOperationError(err instanceof Error ? err.message : 'Erreur lors de la suppression');
    }
  };

  const getCollaboratorCount = (moduleId: string) => {
    return collaborators.filter(c => c.modules.includes(moduleId) && c.isActive).length;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Catégories</h1>
          <p className="text-gray-600 mt-2">
            Gérez les catégories de votre organisation
          </p>
        </div>
        <Button onClick={() => setIsFormOpen(true)} className="bg-purple-500 hover:bg-purple-600">
          <Plus className="mr-2 h-4 w-4" />
          Nouvelle catégorie
        </Button>
      </div>

      {/* Error Messages */}
      {(error || operationError) && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="flex">
            <AlertCircle className="h-5 w-5 text-red-400" />
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">
                Erreur
              </h3>
              <div className="mt-2 text-sm text-red-700">
                {error || operationError}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="flex items-center space-x-4">
        <div className="flex-1">
          <Input
            placeholder="Rechercher par nom ou description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-md"
          />
        </div>
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <Layers className="h-4 w-4" />
          <span>{filteredModules.length} catégorie(s)</span>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500 mx-auto"></div>
          <p className="mt-2 text-sm text-gray-600">Chargement des catégories...</p>
        </div>
      )}

      {/* Modules Grid */}
      {!isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredModules.map((module) => (
            <Card key={module.id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3 flex-1">
                    <div 
                      className="w-4 h-4 rounded-full flex-shrink-0"
                      style={{ backgroundColor: module.color }}
                    />
                    <div className="min-w-0 flex-1">
                      <CardTitle className="text-lg truncate">{module.name}</CardTitle>
                      <Badge variant={module.isActive ? "success" : "secondary"} className="mt-1">
                        {module.isActive ? 'Actif' : 'Inactif'}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex space-x-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEdit(module)}
                      className="h-8 w-8"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(module.id)}
                      className="h-8 w-8 text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Description */}
                <p className="text-sm text-gray-600 line-clamp-2">
                  {module.description}
                </p>

                {/* Stats */}
                <div className="flex items-center justify-between pt-3 border-t">
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Users className="h-4 w-4" />
                    <span>{getCollaboratorCount(module.id)} collaborateur(s)</span>
                  </div>
                  <div 
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: module.color }}
                    title={`Couleur: ${module.color}`}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!isLoading && filteredModules.length === 0 && (
        <div className="text-center py-12">
          <Layers className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">Aucune catégorie</h3>
          <p className="mt-1 text-sm text-gray-500">
            {searchTerm ? 'Aucune catégorie ne correspond à votre recherche.' : 'Commencez par ajouter une nouvelle catégorie.'}
          </p>
        </div>
      )}

      {/* Form Modal */}
      <ModuleForm
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingModule(undefined);
        }}
        onSubmit={handleSubmit}
        module={editingModule}
        isLoading={isLoading}
      />
    </div>
  );
};