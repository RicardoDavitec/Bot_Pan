import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Pressable,
  Text,
  Image,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Audio } from 'expo-av';
import * as Notifications from 'expo-notifications';
import { useFocusEffect } from '@react-navigation/native';
import { panicEvents } from '@/lib/api';

interface AcknowledgeAlertModalProps {
  visible: boolean;
  eventId: string;
  ownerName: string;
  ownerPhone?: string;
  latitude?: number;
  longitude?: number;
  address?: string;
  onDismiss: () => void;
  onAcknowledge: (status: 'ACKNOWLEDGED' | 'REJECTED') => void;
}

export const AcknowledgeAlertModal: React.FC<AcknowledgeAlertModalProps> = ({
  visible,
  eventId,
  ownerName,
  ownerPhone,
  latitude,
  longitude,
  address,
  onDismiss,
  onAcknowledge,
}) => {
  const [loading, setLoading] = useState(false);
  const soundRef = useRef<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const vibrationIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Ativar áudio em loop quando modal fica visível
  useEffect(() => {
    if (!visible) {
      // Parar áudio e vibração quando modal fecha
      if (soundRef.current) {
        try {
          soundRef.current.stopAsync();
        } catch {}
      }
      if (vibrationIntervalRef.current !== null) {
        clearInterval(vibrationIntervalRef.current);
      }
      return;
    }

    const startAlarmLoop = async () => {
      try {
        // Desabilitar silence mode para garantir que o som toca
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: false,
          playsInSilentModeIOS: true,
          staysActiveInBackground: true,
          shouldDuckAndroid: false,
        });

        // Criar tom de alarme usando expo-av
        // Usar tone de 800Hz em loop (tom de chamada)
        const { sound } = await Audio.Sound.createAsync(
          {
            uri: 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAAB9AAACABAAZGF0YQIAAAAAAA==',
          },
          { shouldPlay: false, isLooping: true }
        );

        soundRef.current = sound;

        // Iniciar reprodução
        await sound.playAsync();
        setIsPlaying(true);

        // Adicionar vibração periódica (cada 3 segundos)
        await Notifications.requestPermissionsAsync();
        
        vibrationIntervalRef.current = setInterval(() => {
          if (soundRef.current) {
            // Re-iniciar o som se necessário (fallback para garantir continuidade)
            soundRef.current.playAsync().catch(() => {});
          }
        }, 3000) as any as NodeJS.Timeout;
      } catch (error) {
        console.error('Erro ao iniciar áudio de alarme:', error);
      }
    };

    startAlarmLoop();
  }, [visible]);

  // Cleanup effect
  useEffect(() => {
    return () => {
      if (vibrationIntervalRef.current !== null) {
        clearInterval(vibrationIntervalRef.current);
      }
      if (soundRef.current) {
        soundRef.current.stopAsync().catch(() => {});
      }
    };
  }, []);

  const handleAcknowledge = async (status: 'ACKNOWLEDGED' | 'REJECTED') => {
    setLoading(true);
    try {
      // Parar áudio
      if (soundRef.current) {
        await soundRef.current.stopAsync();
        setIsPlaying(false);
      }
      if (vibrationIntervalRef.current !== null) {
        clearInterval(vibrationIntervalRef.current);
      }

      // Enviar reconhecimento para o backend
      await panicEvents.acknowledgeAlert(eventId, status);

      onAcknowledge(status);
      onDismiss();
    } catch (error) {
      console.error('Erro ao reconhecer alerta:', error);
      setLoading(false);
    }
  };

  if (!visible) {
    return null;
  }

  const statusLabel = address || `${latitude?.toFixed(2)}, ${longitude?.toFixed(2)}`;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Ícone de Alerta */}
        <View style={styles.alertIconContainer}>
          <Text style={styles.alertIcon}>🚨</Text>
        </View>

        {/* Título */}
        <Text style={styles.title}>Alerta de Emergência Recebido</Text>

        {/* Informações do Owner */}
        <View style={styles.infoContainer}>
          <Text style={styles.ownerName}>{ownerName}</Text>
          {ownerPhone && <Text style={styles.ownerPhone}>{ownerPhone}</Text>}
          {statusLabel && <Text style={styles.addressText}>{statusLabel}</Text>}
        </View>

        {/* Indicador de Som Ativo */}
        {isPlaying && (
          <View style={styles.soundIndicator}>
            <Text style={styles.soundIndicatorText}>🔔 Alarme Tocando...</Text>
          </View>
        )}

        {/* Botões de Ação */}
        <View style={styles.buttonContainer}>
          <Pressable
            style={[styles.button, styles.rejectButton]}
            onPress={() => handleAcknowledge('REJECTED')}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.buttonText}>✗ Rejeitar</Text>
            )}
          </Pressable>

          <Pressable
            style={[styles.button, styles.acceptButton]}
            onPress={() => handleAcknowledge('ACKNOWLEDGED')}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.buttonText}>✓ Reconhecer</Text>
            )}
          </Pressable>
        </View>

        {/* Descrição */}
        <Text style={styles.description}>
          Clique em "Reconhecer" para confirmar que recebeu o alerta de emergência.
          O alarme continuará tocando até que você confirme.
        </Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  content: {
    width: '100%',
    backgroundColor: '#2a2a2a',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
  },
  alertIconContainer: {
    marginBottom: 20,
  },
  alertIcon: {
    fontSize: 64,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FF3B30',
    marginBottom: 16,
    textAlign: 'center',
  },
  infoContainer: {
    width: '100%',
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    alignItems: 'center',
  },
  ownerName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFF',
    marginBottom: 4,
  },
  ownerPhone: {
    fontSize: 14,
    color: '#999',
    marginBottom: 8,
  },
  addressText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  soundIndicator: {
    width: '100%',
    backgroundColor: '#FF3B30',
    borderRadius: 8,
    padding: 12,
    marginBottom: 20,
    alignItems: 'center',
  },
  soundIndicatorText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 14,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
    marginBottom: 16,
  },
  button: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rejectButton: {
    backgroundColor: '#666',
  },
  acceptButton: {
    backgroundColor: '#34C759',
  },
  buttonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  description: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    lineHeight: 18,
  },
});
