import React, { useState } from 'react';
import { Sidebar } from '../../components/Layout/Sidebar';
import { Navbar } from '../../components/Layout/Navbar';
import { Dashboard } from '../../components/Dashboard/Dashboard';
import { CollaboratorsList } from '../../components/Collaborators/CollaboratorsList';
import { ModulesList } from '../../components/Modules/ModulesList';
import { NotificationsList } from '../../components/Notifications/NotificationsList';
import { Settings } from '../../components/Settings/Settings';
import { AdminProfile } from '../../components/Admin/AdminProfile';

export const AdminPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'collaborators':
        return <CollaboratorsList />;
      case 'modules':
        return <ModulesList />;
      case 'notifications':
        return <NotificationsList />;
      case 'settings':
        return <Settings />;
      case 'profile':
        return <AdminProfile />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      <div className="flex-1 flex flex-col">
        <Navbar onTabChange={setActiveTab} />
        <main className="flex-1 overflow-y-auto">
          <div className="p-8">
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  );
};