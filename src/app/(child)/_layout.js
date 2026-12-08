import { Tabs } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { tabOptions } from '../../components/tabOptions';
import { FloatingTabBar } from '../../components/ui';

// Tab mode anak. Anak hanya melihat data dirinya sendiri.
export default function ChildTabs() {
  return (
    <Tabs screenOptions={tabOptions()} tabBar={(props) => <FloatingTabBar {...props} tone="primary" />}>
      <Tabs.Screen
        name="belajar"
        options={{
          title: 'Peta',
          tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'map' : 'map-outline'} size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="lencana"
        options={{
          title: 'Lencana',
          tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'trophy' : 'trophy-outline'} size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="profil"
        options={{
          title: 'Aku',
          tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'happy' : 'happy-outline'} size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}
