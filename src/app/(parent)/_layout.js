import { Tabs } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { tabOptions } from '../../components/tabOptions';
import { FloatingTabBar } from '../../components/ui';

// Tab mode orang tua.
export default function ParentTabs() {
  return (
    <Tabs screenOptions={tabOptions()} tabBar={(props) => <FloatingTabBar {...props} tone="primary" />}>
      <Tabs.Screen
        name="anak"
        options={{
          title: 'Anak',
          tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'people' : 'people-outline'} size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="progres"
        options={{
          title: 'Progres',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? 'stats-chart' : 'stats-chart-outline'} size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="akun"
        options={{
          title: 'Akun',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? 'person-circle' : 'person-circle-outline'} size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
