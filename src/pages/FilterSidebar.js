import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView } from 'react-native';

import { sidebarStyles as s } from '../styles/FilterSidebar.styles';

export const OWNER_OPTIONS = ['1st Owner', '2nd Owner', '3rd Owner', '4th Owner', '4+ Owners'];
export const BODY_OPTIONS = ['Hatchback', 'Sedan', 'SUV', 'MUV', 'Luxury'];
const TRANSMISSION_OPTIONS = ['Manual', 'Automatic'];
const SEAT_OPTIONS = [4, 5, 6, 7, 8, 9];

const COLOR_OPTIONS = [
  { name: 'White', hex: '#FFFFFF' },
  { name: 'Silver', hex: '#C0C0C0' },
  { name: 'Grey', hex: '#808080' },
  { name: 'Black', hex: '#111111' },
  { name: 'Red', hex: '#D32F2F' },
  { name: 'Blue', hex: '#1E5BD8' },
  { name: 'Brown', hex: '#7B4B2A' },
  { name: 'Beige', hex: '#E5D3B3' },
  { name: 'Green', hex: '#2E7D32' },
  { name: 'Yellow', hex: '#F4C20D' },
  { name: 'Orange', hex: '#F57C00' },
  { name: 'Other', hex: '#B4BCCB' },
];

export const FEATURE_GROUPS = [
  {
    title: 'Premium Features',
    items: [
      { name: 'Infotainment System', icon: '📺' },
      { name: 'Rear AC', icon: '❄️' },
      { name: 'Sunroof', icon: '🌞' },
      { name: 'Leather Upholstery', icon: '💺' },
      { name: 'Alloy Wheels', icon: '🛞' },
      { name: 'Bluetooth', icon: '🎧' },
    ],
  },
  {
    title: 'Smart Features',
    items: [
      { name: 'Carplay', icon: '📱' },
      { name: 'Parking Assist', icon: '🅿️' },
      { name: 'Cruise Control', icon: '⏱️' },
      { name: 'Push Button Start', icon: '🔑' },
    ],
  },
  {
    title: 'Safety Features',
    items: [
      { name: 'Airbags', icon: '🛡️' },
      { name: 'ABS', icon: '🛑' },
      { name: 'Rear Camera', icon: '📷' },
    ],
  },
  {
    title: 'VIP Features',
    items: [
      { name: 'Special Number', icon: '🔢' },
      { name: '360 Camera', icon: '🎥' },
      { name: 'Ventilated Seats', icon: '🌬️' },
      { name: 'GPS Navigation', icon: '📍' },
      { name: 'TPMS', icon: '🔧' },
    ],
  },
];

const clean = (value) => String(value || '').toLowerCase().trim();
const digitsOnly = (text) => String(text).replace(/[^0-9]/g, '');

const Section = ({ title, open, onToggle, children }) => (
  <View style={s.section}>
    <TouchableOpacity style={s.sectionHeader} onPress={onToggle} activeOpacity={0.7}>
      <Text style={s.sectionTitle}>{title}</Text>
      <View style={s.chevronCircle}>
        <Text style={s.chevron}>{open ? '︿' : '﹀'}</Text>
      </View>
    </TouchableOpacity>
    {open ? <View style={s.sectionBody}>{children}</View> : null}
  </View>
);

const Option = ({ label, count, active, onPress, icon, dotColor }) => (
  <TouchableOpacity style={s.optionRow} onPress={onPress} activeOpacity={0.7}>
    <View style={[s.checkbox, active && s.checkboxActive]}>
      {active ? <Text style={s.checkMark}>✓</Text> : null}
    </View>
    {icon ? <Text style={s.optionIcon}>{icon}</Text> : null}
    {dotColor ? <View style={[s.colorDot, { backgroundColor: dotColor }]} /> : null}
    <Text style={[s.optionLabel, active && s.optionLabelActive]} numberOfLines={1}>
      {label}
    </Text>
    <Text style={s.optionCount}>{count}</Text>
  </TouchableOpacity>
);

const RangeInputs = ({ minValue, maxValue, onMin, onMax, minHint, maxHint, prefix }) => (
  <View style={s.rangeRow}>
    <View style={s.rangeBox}>
      <Text style={s.rangeCaption}>Minimum</Text>
      <View style={s.rangeInputWrap}>
        {prefix ? <Text style={s.rangePrefix}>{prefix}</Text> : null}
        <TextInput
          style={s.rangeInput}
          value={minValue}
          onChangeText={(t) => onMin(digitsOnly(t))}
          placeholder={minHint}
          placeholderTextColor="#A0A8B8"
          keyboardType="numeric"
        />
      </View>
    </View>
    <Text style={s.rangeDash}>–</Text>
    <View style={s.rangeBox}>
      <Text style={s.rangeCaption}>Maximum</Text>
      <View style={s.rangeInputWrap}>
        {prefix ? <Text style={s.rangePrefix}>{prefix}</Text> : null}
        <TextInput
          style={s.rangeInput}
          value={maxValue}
          onChangeText={(t) => onMax(digitsOnly(t))}
          placeholder={maxHint}
          placeholderTextColor="#A0A8B8"
          keyboardType="numeric"
        />
      </View>
    </View>
  </View>
);

export default function FilterSidebar({
  vehicleType,
  vehicles,
  brandOptions,
  fuelOptions,
  range,
  setRange,
  selectedBrands,
  toggleBrand,
  selectedFuel,
  setSelectedFuel,
  selectedTransmission,
  setSelectedTransmission,
  selectedBodyTypes,
  toggleBodyType,
  selectedOwners,
  toggleOwner,
  picks,
  togglePick,
  onClear,
}) {
  const [open, setOpen] = useState({
    budget: true,
    brand: true,
    year: true,
    kms: true,
    fuel: true,
    body: false,
    transmission: false,
    owner: false,
    features: false,
    seats: false,
    color: false,
    city: false,
  });
  const [brandSearch, setBrandSearch] = useState('');

  const toggle = (key) => setOpen((p) => ({ ...p, [key]: !p[key] }));
  const setField = (key) => (value) => setRange((p) => ({ ...p, [key]: value }));

  // Counts are taken from the vehicles of the chosen category.
  const base = vehicles.filter((v) => !vehicleType || v.type === vehicleType);
  const count = (key, value) =>
    base.filter((v) => clean(v[key]) === clean(value)).length;
  const featureCount = (name) =>
    base.filter(
      (v) => Array.isArray(v.features) && v.features.some((f) => clean(f) === clean(name))
    ).length;
  const seatCount = (n) => base.filter((v) => Number(v.seats) === n).length;

  const cityOptions = [
    ...new Set(base.map((v) => v.locationText).filter(Boolean)),
  ].sort();

  const visibleBrands = brandOptions.filter((b) =>
    clean(b).includes(clean(brandSearch))
  );

  const showCarOnly = vehicleType === '' || vehicleType === 'Car';

  // Chips of the filters that are switched on.
  const chips = [];
  selectedBrands.forEach((b) => chips.push({ key: `b-${b}`, label: b, remove: () => toggleBrand(b) }));
  if (selectedFuel) chips.push({ key: 'fuel', label: selectedFuel, remove: () => setSelectedFuel('') });
  if (selectedTransmission) {
    chips.push({ key: 'trans', label: selectedTransmission, remove: () => setSelectedTransmission('') });
  }
  selectedBodyTypes.forEach((b) => chips.push({ key: `bt-${b}`, label: b, remove: () => toggleBodyType(b) }));
  selectedOwners.forEach((o) => chips.push({ key: `o-${o}`, label: o, remove: () => toggleOwner(o) }));
  picks.features.forEach((f) => chips.push({ key: `f-${f}`, label: f, remove: () => togglePick('features', f) }));
  picks.seats.forEach((n) => chips.push({ key: `s-${n}`, label: `${n} Seater`, remove: () => togglePick('seats', n) }));
  picks.colors.forEach((c) => chips.push({ key: `c-${c}`, label: c, remove: () => togglePick('colors', c) }));
  picks.cities.forEach((c) => chips.push({ key: `ct-${c}`, label: c, remove: () => togglePick('cities', c) }));
  if (range.priceMin || range.priceMax) {
    chips.push({
      key: 'price',
      label: `₹${range.priceMin || '0'} - ${range.priceMax ? `₹${range.priceMax}` : 'Any'}`,
      remove: () => setRange((p) => ({ ...p, priceMin: '', priceMax: '' })),
    });
  }
  if (range.yearMin || range.yearMax) {
    chips.push({
      key: 'year',
      label: `Year ${range.yearMin || 'Any'} - ${range.yearMax || 'Any'}`,
      remove: () => setRange((p) => ({ ...p, yearMin: '', yearMax: '' })),
    });
  }
  if (range.kmsMin || range.kmsMax) {
    chips.push({
      key: 'kms',
      label: `${range.kmsMin || '0'} - ${range.kmsMax || 'Any'} km`,
      remove: () => setRange((p) => ({ ...p, kmsMin: '', kmsMax: '' })),
    });
  }

  return (
    <View style={s.panel}>
      <View style={s.header}>
        <Text style={s.headerTitle}>Filters</Text>
        <TouchableOpacity onPress={onClear} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text style={s.clearAll}>Clear All</Text>
        </TouchableOpacity>
      </View>

      {chips.length > 0 ? (
        <View style={s.chipsWrap}>
          {chips.map((chip) => (
            <TouchableOpacity key={chip.key} style={s.chip} onPress={chip.remove} activeOpacity={0.8}>
              <Text style={s.chipText} numberOfLines={1}>{chip.label}</Text>
              <Text style={s.chipX}>✕</Text>
            </TouchableOpacity>
          ))}
        </View>
      ) : null}

      <ScrollView style={s.scroll} showsVerticalScrollIndicator nestedScrollEnabled>
        <Section title="Budget" open={open.budget} onToggle={() => toggle('budget')}>
          <RangeInputs
            prefix="₹"
            minValue={range.priceMin}
            maxValue={range.priceMax}
            onMin={setField('priceMin')}
            onMax={setField('priceMax')}
            minHint="Min"
            maxHint="Max"
          />
        </Section>

        <Section title="Make & Model" open={open.brand} onToggle={() => toggle('brand')}>
          <TextInput
            style={s.searchInput}
            value={brandSearch}
            onChangeText={setBrandSearch}
            placeholder="Search a brand"
            placeholderTextColor="#A0A8B8"
          />
          <View style={s.listBox}>
            <ScrollView nestedScrollEnabled showsVerticalScrollIndicator>
              {visibleBrands.length === 0 ? (
                <Text style={s.emptyText}>No brand found</Text>
              ) : (
                visibleBrands.map((brand) => (
                  <Option
                    key={brand}
                    label={brand}
                    count={count('brand', brand)}
                    active={selectedBrands.includes(brand)}
                    onPress={() => toggleBrand(brand)}
                  />
                ))
              )}
            </ScrollView>
          </View>
        </Section>

        <Section title="Model Year" open={open.year} onToggle={() => toggle('year')}>
          <RangeInputs
            minValue={range.yearMin}
            maxValue={range.yearMax}
            onMin={setField('yearMin')}
            onMax={setField('yearMax')}
            minHint="2004"
            maxHint={String(new Date().getFullYear())}
          />
        </Section>

        <Section title="Kms Driven" open={open.kms} onToggle={() => toggle('kms')}>
          <RangeInputs
            minValue={range.kmsMin}
            maxValue={range.kmsMax}
            onMin={setField('kmsMin')}
            onMax={setField('kmsMax')}
            minHint="0 km"
            maxHint="Max km"
          />
        </Section>

        <Section title="Fuel" open={open.fuel} onToggle={() => toggle('fuel')}>
          {fuelOptions.map((fuel) => (
            <Option
              key={fuel}
              label={fuel}
              count={count('fuelType', fuel)}
              active={selectedFuel === fuel}
              onPress={() => setSelectedFuel(selectedFuel === fuel ? '' : fuel)}
            />
          ))}
        </Section>

        {showCarOnly ? (
          <Section title="Body Type" open={open.body} onToggle={() => toggle('body')}>
            {BODY_OPTIONS.map((body) => (
              <Option
                key={body}
                label={body}
                count={count('bodyType', body)}
                active={selectedBodyTypes.includes(body)}
                onPress={() => toggleBodyType(body)}
              />
            ))}
          </Section>
        ) : null}

        {vehicleType !== 'Two Wheeler' ? (
          <Section title="Transmission" open={open.transmission} onToggle={() => toggle('transmission')}>
            {TRANSMISSION_OPTIONS.map((t) => (
              <Option
                key={t}
                label={t}
                count={count('transmission', t)}
                active={selectedTransmission === t}
                onPress={() => setSelectedTransmission(selectedTransmission === t ? '' : t)}
              />
            ))}
          </Section>
        ) : null}

        <Section title="Owner" open={open.owner} onToggle={() => toggle('owner')}>
          {OWNER_OPTIONS.map((o) => (
            <Option
              key={o}
              label={o}
              count={count('ownerType', o)}
              active={selectedOwners.includes(o)}
              onPress={() => toggleOwner(o)}
            />
          ))}
        </Section>

        <Section title="Color" open={open.color} onToggle={() => toggle('color')}>
          {COLOR_OPTIONS.map((c) => (
            <Option
              key={c.name}
              label={c.name}
              dotColor={c.hex}
              count={count('color', c.name)}
              active={picks.colors.includes(c.name)}
              onPress={() => togglePick('colors', c.name)}
            />
          ))}
        </Section>

        {showCarOnly ? (
          <Section title="Features" open={open.features} onToggle={() => toggle('features')}>
            {FEATURE_GROUPS.map((group) => (
              <View key={group.title}>
                <Text style={s.groupLabel}>{group.title}</Text>
                {group.items.map((item) => (
                  <Option
                    key={item.name}
                    label={item.name}
                    icon={item.icon}
                    count={featureCount(item.name)}
                    active={picks.features.includes(item.name)}
                    onPress={() => togglePick('features', item.name)}
                  />
                ))}
              </View>
            ))}
          </Section>
        ) : null}

        {showCarOnly ? (
          <Section title="Seats" open={open.seats} onToggle={() => toggle('seats')}>
            <View style={s.seatGrid}>
              {SEAT_OPTIONS.map((n) => {
                const active = picks.seats.includes(n);
                return (
                  <TouchableOpacity
                    key={n}
                    style={[s.seatTile, active && s.seatTileActive]}
                    onPress={() => togglePick('seats', n)}
                    activeOpacity={0.8}
                  >
                    <Text style={s.seatIcon}>💺</Text>
                    <Text style={[s.seatText, active && s.seatTextActive]}>{n} Seater</Text>
                    <Text style={[s.seatCount, active && s.seatTextActive]}>({seatCount(n)})</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Section>
        ) : null}

        {cityOptions.length > 0 ? (
          <Section title="City" open={open.city} onToggle={() => toggle('city')}>
            {cityOptions.map((city) => (
              <Option
                key={city}
                label={city}
                count={count('locationText', city)}
                active={picks.cities.includes(city)}
                onPress={() => togglePick('cities', city)}
              />
            ))}
          </Section>
        ) : null}
      </ScrollView>
    </View>
  );
}