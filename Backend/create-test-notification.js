const axios = require('axios');

const BASE_URL = 'http://localhost:8080';

async function createTestNotification() {
    try {
        console.log('🧪 Création d\'une notification de test...');
        
        // 1. Login
        const loginResponse = await axios.post(`${BASE_URL}/api/auth/login`, {
            email: 'admin@notifyhub.com',
            password: 'admin123'
        });
        
        const token = loginResponse.data.token;
        console.log('✅ Connexion réussie');
        
        // 2. Créer une notification de test
        const testNotification = {
            title: 'Test Notification - ' + new Date().toISOString(),
            content: 'Ceci est une notification de test pour vérifier l\'affichage',
            moduleId: null,
            targetType: 'ALL',
            targetCollaborators: [],
            singleCollaborator: null,
            emailType: 'PRIMARY',
            frequency: 'ONCE',
            priority: 'MEDIUM',
            status: 'ACTIVE',
            sendNow: false
        };
        
        console.log('📝 Données de la notification:', testNotification);
        
        const createResponse = await axios.post(`${BASE_URL}/api/notifications`, testNotification, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        console.log('✅ Notification créée:', createResponse.data);
        
        // 3. Récupérer toutes les notifications
        const getAllResponse = await axios.get(`${BASE_URL}/api/notifications`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        console.log('📊 Toutes les notifications:', getAllResponse.data);
        console.log('📊 Nombre total de notifications:', getAllResponse.data.length);
        
        // 4. Vérifier que la nouvelle notification est dans la liste
        const newNotification = getAllResponse.data.find(n => n.id === createResponse.data.id);
        if (newNotification) {
            console.log('✅ Nouvelle notification trouvée dans la liste');
        } else {
            console.log('❌ Nouvelle notification NON trouvée dans la liste');
        }
        
    } catch (error) {
        console.error('❌ Erreur:', error.message);
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', error.response.data);
        }
    }
}

createTestNotification();
