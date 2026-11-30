import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  Animated,
  Modal,
  Pressable,
  Text,
  View,
} from 'react-native';
import { BlurView } from 'expo-blur';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  MapPin,
} from 'lucide-react-native';

export type AlertVariant = 'success' | 'error' | 'warning' | 'info' | 'geofence';

export interface AlertAction {
  label: string;
  variant?: 'primary' | 'secondary' | 'danger';
  onPress?: () => void;
}

export interface AlertOptions {
  title: string;
  message: string;
  variant?: AlertVariant;
  actions?: AlertAction[];
}

interface AlertContextValue {
  showAlert: (options: AlertOptions) => void;
  hideAlert: () => void;
}

const AlertContext = createContext<AlertContextValue>({
  showAlert: () => {},
  hideAlert: () => {},
});

const VARIANT_CONFIG: Record<
  AlertVariant,
  { bg: string; iconColor: string; ring: string }
> = {
  success: { bg: '#DCFCE7', iconColor: '#16A34A', ring: '#BBF7D0' },
  error: { bg: '#FEE2E2', iconColor: '#DC2626', ring: '#FECACA' },
  warning: { bg: '#FEF3C7', iconColor: '#D97706', ring: '#FDE68A' },
  info: { bg: '#E0E7FF', iconColor: '#0A1D37', ring: '#C7D2FE' },
  geofence: { bg: '#FEF3C7', iconColor: '#D97706', ring: '#FDE68A' },
};

export function AlertProvider({ children }: { children: React.ReactNode }) {
  const [alertState, setAlertState] = useState<AlertOptions | null>(null);
  const scaleAnim = useRef(new Animated.Value(0.88)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  const showAlert = useCallback((options: AlertOptions) => {
    setAlertState(options);
  }, []);

  const hideAlert = useCallback(() => {
    Animated.parallel([
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 140,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 0.9,
        duration: 140,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setAlertState(null);
    });
  }, [opacityAnim, scaleAnim]);

  useEffect(() => {
    if (alertState) {
      scaleAnim.setValue(0.88);
      opacityAnim.setValue(0);
      Animated.parallel([
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          damping: 16,
          stiffness: 220,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [alertState, opacityAnim, scaleAnim]);

  const variant: AlertVariant = alertState?.variant ?? 'info';
  const cfg = VARIANT_CONFIG[variant];
  const actions: AlertAction[] =
    alertState?.actions && alertState.actions.length > 0
      ? alertState.actions
      : [{ label: 'OK', variant: 'primary' }];

  const renderIcon = () => {
    switch (variant) {
      case 'success':
        return <CheckCircle2 size={30} color={cfg.iconColor} />;
      case 'error':
        return <AlertCircle size={30} color={cfg.iconColor} />;
      case 'warning':
        return <AlertTriangle size={30} color={cfg.iconColor} />;
      case 'geofence':
        return <MapPin size={30} color={cfg.iconColor} />;
      default:
        return <Info size={30} color={cfg.iconColor} />;
    }
  };

  return (
    <AlertContext.Provider value={{ showAlert, hideAlert }}>
      {children}

      <Modal
        visible={Boolean(alertState)}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={hideAlert}
      >
        <Animated.View
          style={{ opacity: opacityAnim }}
          className="flex-1 bg-[#061224]/55 items-center justify-center px-6"
        >
          <BlurView
            intensity={22}
            tint="dark"
            style={{ position: 'absolute', inset: 0 }}
          />
          <Animated.View
            style={{ transform: [{ scale: scaleAnim }] }}
            className="w-full max-w-[360px] bg-white/95 rounded-3xl p-6 shadow-2xl border border-white/80 items-center"
          >
            {/* Glowing Icon Badge */}
            <View
              style={{ backgroundColor: cfg.ring }}
              className="w-16 h-16 rounded-full items-center justify-center mb-4"
            >
              <View
                style={{ backgroundColor: cfg.bg }}
                className="w-12 h-12 rounded-full items-center justify-center"
              >
                {renderIcon()}
              </View>
            </View>

            <Text className="text-lg font-extrabold text-[#0A1D37] text-center">
              {alertState?.title}
            </Text>

            <Text className="text-sm text-slate-600 text-center mt-2 leading-5">
              {alertState?.message}
            </Text>

            {/* Action Buttons */}
            <View
              className={`w-full mt-6 gap-2.5 ${
                actions.length === 2 ? 'flex-row' : ''
              }`}
            >
              {actions.map((action, idx) => {
                const isSecondary = action.variant === 'secondary';
                const isDanger = action.variant === 'danger';
                const btnClass = isSecondary
                  ? 'border border-slate-300 bg-white'
                  : isDanger
                  ? 'bg-red-600'
                  : 'bg-amber-500';
                const textClass = isSecondary
                  ? 'text-[#0A1D37]'
                  : isDanger
                  ? 'text-white'
                  : 'text-[#0A1D37]';

                return (
                  <Pressable
                    key={`${action.label}-${idx}`}
                    onPress={() => {
                      hideAlert();
                      action.onPress?.();
                    }}
                    className={`${
                      actions.length === 2 ? 'flex-1' : 'w-full'
                    } ${btnClass} h-11 rounded-xl items-center justify-center active:opacity-80`}
                  >
                    <Text className={`${textClass} font-extrabold text-sm`}>
                      {action.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </Animated.View>
        </Animated.View>
      </Modal>
    </AlertContext.Provider>
  );
}

export function useAppAlert() {
  return useContext(AlertContext);
}
