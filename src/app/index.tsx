import { useEffect } from 'react';
import { useRouter } from 'expo-router';

/** 启动入口: 知叙课表只有课表页, 直接进入 */
export default function IndexGate() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/timetable');
  }, [router]);
  return null;
}
