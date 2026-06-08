import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native";
import P9_Notification from "./pages/P9_2_Notification/NotificationScreen";

export default function App() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "white" }}>
      <P9_Notification />
    </SafeAreaView>
  );
}