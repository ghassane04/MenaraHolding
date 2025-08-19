// Test script pour vérifier le chargement des données côté frontend
console.log('🧪 Testing frontend data loading...');

// Simuler le localStorage avec un utilisateur connecté
const mockUser = {
  id: 1,
  email: 'admin@notifyhub.com',
  name: 'Admin User',
  role: 'ADMIN',
  token: 'mock-token'
};

localStorage.setItem('notifyhub_user', JSON.stringify(mockUser));

console.log('✅ Mock user set in localStorage');

// Instructions pour tester manuellement
console.log('\n📋 Instructions pour tester manuellement:');
console.log('1. Ouvrez l\'application dans le navigateur');
console.log('2. Connectez-vous avec admin@notifyhub.com / admin123');
console.log('3. Créez une notification');
console.log('4. Vérifiez qu\'elle apparaît dans le dashboard');
console.log('5. Déconnectez-vous et reconnectez-vous');
console.log('6. Vérifiez que la notification est toujours visible');
console.log('7. Vérifiez le nombre de notifications dans le dropdown');

console.log('\n🔧 Si les notifications ne persistent pas:');
console.log('- Vérifiez les logs du navigateur (F12)');
console.log('- Vérifiez les logs du backend');
console.log('- Exécutez le script test-notifications.js côté backend');
