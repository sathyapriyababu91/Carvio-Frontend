// components/RcCheckModal.js
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { API_URL } from '../utils/config';

const REG_PATTERN = /^[A-Z]{2}[0-9]{1,2}[A-Z]{0,3}[0-9]{1,4}$/;

const Row = ({ label, value }) =>
  value ? (
    <View style={s.row}>
      <Text style={s.rowLabel}>{label}</Text>
      <Text style={s.rowValue}>{value}</Text>
    </View>
  ) : null;

export default function RcCheckModal({ visible, onClose }) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [vehicle, setVehicle] = useState(null);
  const [reg, setReg] = useState('');

  const reset = () => {
    setError('');
    setVehicle(null);
  };

  const close = () => {
    reset();
    setInput('');
    onClose();
  };

  const check = async () => {
    const clean = input.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
    reset();

    if (!REG_PATTERN.test(clean)) {
      setError('Enter a valid vehicle number (e.g., TN 38 BH 6296)');
      return;
    }

    setReg(clean);
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/rc/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ regNumber: clean }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success && data.vehicle) {
        setVehicle(data.vehicle);
      } else {
        setError(data.message || 'Could not fetch RC details. Try again.');
      }
    } catch (e) {
      setError('Network error. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={close}>
      <Pressable style={s.backdrop} onPress={close}>
        {/* inner Pressable stops taps on the sheet from closing it */}
        <Pressable style={s.sheet} onPress={() => {}}>
          <View style={s.handle} />
          <View style={s.topBar}>
            <Text style={s.heading}>🛡️ RC & Challan Check</Text>
            <Pressable onPress={close} style={s.closeBtn} hitSlop={8}>
              <Text style={s.closeText}>✕</Text>
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingBottom: 24 }}
          >
            <Text style={s.label}>Vehicle Registration Number</Text>
            <View style={s.inputRow}>
              <TextInput
                style={s.input}
                value={input}
                onChangeText={setInput}
                placeholder="TN 38 BH 6296"
                placeholderTextColor="#94A3B8"
                autoCapitalize="characters"
                autoCorrect={false}
                maxLength={13}
                returnKeyType="search"
                onSubmitEditing={check}
              />
              <Pressable style={s.primaryBtn} onPress={check} disabled={loading}>
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={s.primaryBtnText}>Check</Text>
                )}
              </Pressable>
            </View>

            {error ? (
              <View style={s.errorBox}>
                <Text style={s.errorText}>{error}</Text>
              </View>
            ) : null}

            {vehicle ? (
              <View style={s.card}>
                <View style={s.plate}>
                  <Text style={s.plateText}>{reg}</Text>
                </View>
                <Text style={s.model}>{vehicle.model || vehicle.maker || 'Vehicle'}</Text>
                {vehicle.rcStatus ? (
                  <Text style={s.status}>RC Status: {vehicle.rcStatus}</Text>
                ) : null}

                <Text style={s.section}>Owner</Text>
                <Row label="Owner Name" value={vehicle.ownerName} />
                <Row label="Father's Name" value={vehicle.fatherName} />
                <Row label="Ownership" value={vehicle.ownerSerial} />

                <Text style={s.section}>Vehicle</Text>
                <Row label="Class" value={vehicle.vehicleClass} />
                <Row label="Fuel" value={vehicle.fuelType} />
                <Row label="Colour" value={vehicle.color} />
                <Row label="Seats" value={vehicle.seatCapacity} />
                <Row label="Emission Norms" value={vehicle.normsType} />
                <Row label="Chassis No." value={vehicle.chassisNo} />
                <Row label="Engine No." value={vehicle.engineNo} />

                <Text style={s.section}>Registration</Text>
                <Row label="Registered On" value={vehicle.registrationDate} />
                <Row label="RTO Office" value={vehicle.rtoOffice} />
                <Row label="Financer" value={vehicle.financer} />

                <Text style={s.section}>Validity</Text>
                <Row label="Insurance" value={vehicle.insuranceValidUpto} />
                <Row label="Insurer" value={vehicle.insuranceCompany} />
                <Row label="Fitness" value={vehicle.fitnessValidUpto} />
                <Row label="PUC" value={vehicle.pucValidUpto} />
                <Row label="Road Tax" value={vehicle.roadTaxValidUpto} />
              </View>
            ) : null}

            {/* Challan always via official portal (needs captcha/mobile OTP) */}
            <Pressable
              style={s.challanBtn}
              onPress={() =>
                Linking.openURL('https://echallan.parivahan.gov.in/index/accused-challan')
              }
            >
              <Text style={s.challanBtnText}>🚦 Check Pending e-Challan ↗</Text>
            </Pressable>

            <Text style={s.note}>
              Details are fetched from the government Vahan database via a verified
              service. Use only for checking vehicles you are buying or selling.
            </Text>
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(15,28,69,0.58)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 18,
    paddingTop: 8,
    maxHeight: '90%',
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
  },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: '#CBD5E1', marginBottom: 8 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#EEF2F8' },
  heading: { fontSize: 17, fontWeight: '900', color: '#0F1C45' },
  closeBtn: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#F1F5F9', alignItems: 'center', justifyContent: 'center' },
  closeText: { fontSize: 14, fontWeight: '800', color: '#475569' },
  label: { fontSize: 12, fontWeight: '700', color: '#334155', marginTop: 14, marginBottom: 6 },
  inputRow: { flexDirection: 'row', gap: 8 },
  input: { flex: 1, borderWidth: 1.5, borderColor: '#CBD5E1', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 11, fontSize: 15, fontWeight: '800', color: '#0F1C45', letterSpacing: 1 },
  primaryBtn: { backgroundColor: '#2F6FED', minWidth: 78, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  primaryBtnText: { color: '#fff', fontWeight: '800', fontSize: 14 },
  errorBox: { marginTop: 10, backgroundColor: '#FEF2F2', borderRadius: 10, padding: 10, borderLeftWidth: 4, borderLeftColor: '#DC2626' },
  errorText: { color: '#B91C1C', fontSize: 12.5, fontWeight: '700' },
  card: { marginTop: 14, backgroundColor: '#F8FAFC', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: '#E2E8F0' },
  plate: { alignSelf: 'flex-start', backgroundColor: '#FDE047', borderWidth: 2, borderColor: '#0F1C45', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 4 },
  plateText: { fontSize: 17, fontWeight: '900', letterSpacing: 2, color: '#0F1C45' },
  model: { marginTop: 10, fontSize: 17, fontWeight: '900', color: '#0F1C45' },
  status: { marginTop: 2, fontSize: 12.5, fontWeight: '700', color: '#16A34A' },
  section: { marginTop: 14, marginBottom: 2, fontSize: 11, fontWeight: '900', letterSpacing: 1.2, color: '#2F6FED', textTransform: 'uppercase' },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#E8EDF5' },
  rowLabel: { fontSize: 12.5, color: '#64748B', flexShrink: 0 },
  rowValue: { fontSize: 13, fontWeight: '800', color: '#0F1C45', flex: 1, textAlign: 'right' },
  challanBtn: { marginTop: 14, borderWidth: 1.5, borderColor: '#16A34A', borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  challanBtnText: { color: '#166534', fontWeight: '800', fontSize: 13 },
  note: { marginTop: 12, fontSize: 11, lineHeight: 16, color: '#94A3B8' },
});