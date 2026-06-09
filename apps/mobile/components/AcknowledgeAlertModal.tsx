import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Pressable,
  Text,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { panicEvents } from '@/lib/api';
import { startPanicAlarmLoop, stopPanicAlarmLoop } from '@/lib/panic-alarm-loop';
import { isEmergencyAlarmActive } from '@/lib/emergency-alarm';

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
  const [isPlaying, setIsPlaying] = useState(false);
  const [soundError, setSoundError] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) {
      setIsPlaying(false);
      setSoundError(null);
      return;
    }

    let cancelled = false;

    void startPanicAlarmLoop({
      eventId,
      ownerName,
      ownerPhone,
      latitude,
      longitude,
      address,
    }).then((soundOk) => {
      if (cancelled) return;
      setIsPlaying(soundOk || isEmergencyAlarmActive());
      if (!soundOk) {
        setSoundError('Som indisponivel — pulso de notificacao ativo como reforco');
      }
    });

    return () => {
      cancelled = true;
    };
  }, [visible, eventId, ownerName, ownerPhone, latitude, longitude, address]);

  const handleAcknowledge = async (status: 'ACKNOWLEDGED' | 'REJECTED') => {
    setLoading(true);
    try {
      await stopPanicAlarmLoop();
      setIsPlaying(false);
      await panicEvents.acknowledgeAlert(eventId, status);
      onAcknowledge(status);
      onDismiss();
    } catch (error) {
      console.error('Erro ao reconhecer alerta:', error);
      setLoading(false);
    }
  };

  const statusLabel = address || `${latitude?.toFixed(2)}, ${longitude?.toFixed(2)}`;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="fullScreen" onRequestClose={onDismiss}>
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <View style={styles.alertIconContainer}>
            <Text style={styles.alertIcon}>🚨</Text>
          </View>

          <Text style={styles.title}>Alerta de Emergencia Recebido</Text>

          <View style={styles.infoContainer}>
            <Text style={styles.ownerName}>{ownerName}</Text>
            {ownerPhone && <Text style={styles.ownerPhone}>{ownerPhone}</Text>}
            {statusLabel ? <Text style={styles.addressText}>{statusLabel}</Text> : null}
          </View>

          {isPlaying && (
            <View style={styles.soundIndicator}>
              <Text style={styles.soundIndicatorText}>Alarme tocando...</Text>
            </View>
          )}

          {soundError && !isPlaying && (
            <View style={styles.soundWarning}>
              <Text style={styles.soundWarningText}>{soundError}</Text>
            </View>
          )}

          <View style={styles.buttonContainer}>
            <Pressable
              style={[styles.button, styles.rejectButton]}
              onPress={() => handleAcknowledge('REJECTED')}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={styles.buttonText}>Rejeitar</Text>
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
                <Text style={styles.buttonText}>Reconhecer</Text>
              )}
            </Pressable>
          </View>

          <Text style={styles.description}>
            O alarme continua tocando ate voce confirmar o recebimento do alerta.
          </Text>
        </View>
      </SafeAreaView>
    </Modal>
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
  soundWarning: {
    width: '100%',
    backgroundColor: '#664400',
    borderRadius: 8,
    padding: 12,
    marginBottom: 20,
    alignItems: 'center',
  },
  soundWarningText: {
    color: '#FFE0A0',
    fontSize: 13,
    textAlign: 'center',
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
