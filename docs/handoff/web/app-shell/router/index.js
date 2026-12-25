// ย้าย route ของทุกหน้ามาอยู่ใน children เพื่อให้แสดงข้างใน App Shell
{
  path: '/',
  component: () => import('@/views/WorkspaceLayout.vue'),
  children: [
    { path: '', redirect: { name: 'settings' } },   // เปลี่ยนเป็น 'schedule' เมื่อย้ายหน้าตารางนัดหมายแล้ว
    { path: '/settings', name: 'settings', component: () => import('@/views/SettingsView.vue') },
  ],
}
