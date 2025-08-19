import React from 'react';
import { Settings as SettingsIcon, Mail, Clock, Shield, Database } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Checkbox } from '../ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';

export const Settings: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Paramètres</h1>
        <p className="text-gray-600 mt-2">
          Configurez votre système de notifications
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Email Configuration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Mail className="h-5 w-5" />
              <span>Configuration Email</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium">Serveur SMTP</label>
              <Input placeholder="smtp.gmail.com" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Port</label>
                <Input placeholder="587" />
              </div>
              <div>
                <label className="text-sm font-medium">Sécurité</label>
                <Select defaultValue="tls">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="tls">TLS</SelectItem>
                    <SelectItem value="ssl">SSL</SelectItem>
                    <SelectItem value="none">Aucune</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">Email expéditeur</label>
              <Input placeholder="noreply@notifyhub.com" />
            </div>
            <div>
              <label className="text-sm font-medium">Nom expéditeur</label>
              <Input placeholder="NotifyHub System" />
            </div>
            <Button className="w-full">Tester la configuration</Button>
          </CardContent>
        </Card>

        {/* Scheduling Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Clock className="h-5 w-5" />
              <span>Programmation</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium">Fuseau horaire</label>
              <Select defaultValue="europe/paris">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="europe/paris">Europe/Paris</SelectItem>
                  <SelectItem value="utc">UTC</SelectItem>
                  <SelectItem value="america/new_york">America/New_York</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium">Délai maximum entre tentatives (minutes)</label>
              <Input type="number" defaultValue="30" />
            </div>
            <div>
              <label className="text-sm font-medium">Nombre maximum de tentatives</label>
              <Input type="number" defaultValue="3" />
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox id="retry-failed" defaultChecked />
              <label htmlFor="retry-failed" className="text-sm">
                Réessayer automatiquement les envois échoués
              </label>
            </div>
          </CardContent>
        </Card>

        {/* Security Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Shield className="h-5 w-5" />
              <span>Sécurité</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-2">
              <Checkbox id="require-auth" defaultChecked />
              <label htmlFor="require-auth" className="text-sm">
                Authentification requise pour l'API
              </label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox id="log-activities" defaultChecked />
              <label htmlFor="log-activities" className="text-sm">
                Enregistrer les activités
              </label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox id="encrypt-data" defaultChecked />
              <label htmlFor="encrypt-data" className="text-sm">
                Chiffrer les données sensibles
              </label>
            </div>
            <div>
              <label className="text-sm font-medium">Durée de session (heures)</label>
              <Input type="number" defaultValue="8" />
            </div>
            <Button variant="outline" className="w-full">
              Générer une nouvelle clé API
            </Button>
          </CardContent>
        </Card>

        {/* Database Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Database className="h-5 w-5" />
              <span>Base de données</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium">Sauvegarde automatique</label>
              <Select defaultValue="daily">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="hourly">Toutes les heures</SelectItem>
                  <SelectItem value="daily">Quotidienne</SelectItem>
                  <SelectItem value="weekly">Hebdomadaire</SelectItem>
                  <SelectItem value="monthly">Mensuelle</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium">Rétention des logs (jours)</label>
              <Input type="number" defaultValue="30" />
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox id="compress-backups" defaultChecked />
              <label htmlFor="compress-backups" className="text-sm">
                Compresser les sauvegardes
              </label>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline">Sauvegarder maintenant</Button>
              <Button variant="outline">Restaurer</Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button size="lg" className="bg-purple-500 hover:bg-purple-600">
          Enregistrer les paramètres
        </Button>
      </div>
    </div>
  );
};