import { Tabs } from 'expo-router';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: { height: 0, opacity: 0 }, // Hide tab bar
      }}>
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarButton: () => null }} />
      <Tabs.Screen name="explore" options={{ title: 'Explore', tabBarButton: () => null }} />
      <Tabs.Screen name="orders" options={{ title: 'Orders', tabBarButton: () => null }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarButton: () => null }} />
    </Tabs>
  );
}
