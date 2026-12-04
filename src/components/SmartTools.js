import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

const NAVY = '#0F1C45';
const BLUE = '#2F6FED';
const GREEN = '#16A34A';

const inr = (value) =>
  `₹ ${Math.round(Number(value) || 0).toLocaleString('en-IN')}`;

// Rupees with paise, used by the EMI result and the repayment table.
const inr2 = (value) =>
  `₹ ${(Number(value) || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const toPaise = (value) => Math.round(value * 100) / 100;

// Month by month: interest on the remaining balance, the rest of the EMI
// reduces the loan. The last month clears whatever is left.
const buildSchedule = (principal, monthlyRate, tenure, emi) => {
  const rows = [];
  let balance = principal;

  for (let month = 1; month <= tenure; month += 1) {
    const interest = toPaise(balance * monthlyRate);
    const paid =
      month === tenure
        ? balance
        : Math.min(toPaise(emi - interest), balance);

    balance = toPaise(balance - paid);
    rows.push({ month, interest, paid, balance });
  }

  return rows;
};

const digits = (value) => value.replace(/[^0-9]/g, '');

const numberValue = (value) =>
  value.trim() === '' ? NaN : Number(value);

const Sheet = ({ visible, onClose, children }) => (
  <Modal
    visible={visible}
    transparent
    animationType="slide"
    onRequestClose={onClose}
    statusBarTranslucent
  >
    <View style={s.backdrop}>
      <KeyboardAvoidingView
        style={s.kav}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={s.sheet}>
          <View style={s.handle} />

          <View style={s.topBar}>
            <Pressable onPress={onClose} style={s.backBtn}>
              <Text style={s.backText}>‹ Back</Text>
            </Pressable>

            <Text style={s.heading}>CARVIO Finance</Text>

            <Pressable onPress={onClose} style={s.closeBtn}>
              <Text style={s.closeText}>✕</Text>
            </Pressable>
          </View>

          <ScrollView
            style={s.scroll}
            contentContainerStyle={s.scrollContent}
            showsVerticalScrollIndicator
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            nestedScrollEnabled
          >
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </View>
  </Modal>
);

const Field = ({
  label,
  value,
  onChangeText,
  placeholder,
  decimal = false,
}) => (
  <>
    <Text style={s.label}>{label}</Text>
    <TextInput
      style={s.input}
      value={value}
      onChangeText={onChangeText}
      keyboardType={decimal ? 'decimal-pad' : 'number-pad'}
      placeholder={placeholder}
      placeholderTextColor="#94A3B8"
    />
  </>
);

const Choice = ({ items, value, onChange }) => (
  <View style={s.choiceRow}>
    {items.map((item) => (
      <Pressable
        key={item.value}
        onPress={() => onChange(item.value)}
        style={[
          s.choice,
          value === item.value && s.choiceActive,
        ]}
      >
        <Text
          style={[
            s.choiceText,
            value === item.value && s.choiceTextActive,
          ]}
        >
          {item.label}
        </Text>
      </Pressable>
    ))}
  </View>
);

const ResultRow = ({ label, value, highlight = false }) => (
  <View style={s.resultRow}>
    <Text style={highlight ? s.resultLabelBold : s.resultLabel}>
      {label}
    </Text>
    <Text style={highlight ? s.resultValueBold : s.resultValue}>
      {value}
    </Text>
  </View>
);

/* YEAR-WISE REPAYMENT TABLE */
const TableRow = ({ cells, header = false, shaded = false }) => (
  <View style={[s.tRow, shaded && s.tRowShaded, header && s.tRowHeader]}>
    {cells.map((cell, index) => (
      <Text
        key={index}
        style={[s.tCell, index === 0 && s.tCellMonth, header && s.tHeadText]}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {cell}
      </Text>
    ))}
  </View>
);

const Schedule = ({ rows }) => {
  const years = [];

  for (let i = 0; i < rows.length; i += 12) {
    years.push(rows.slice(i, i + 12));
  }

  return (
    <View>
      <Text style={s.scheduleTitle}>Year-wise Repayment Schedule</Text>

      {years.map((yearRows, yearIndex) => (
        <View key={yearIndex} style={s.table}>
          <View style={s.yearBar}>
            <Text style={s.yearText}>
              Year {yearIndex + 1} ({yearRows.length}{' '}
              {yearRows.length === 1 ? 'Term' : 'Terms'})
            </Text>
          </View>

          <TableRow header cells={['No.', 'Interest', 'Principal', 'Balance']} />

          {yearRows.map((row, index) => (
            <TableRow
              key={row.month}
              shaded={index % 2 === 1}
              cells={[
                row.month - yearIndex * 12,
                inr2(row.interest),
                inr2(row.paid),
                inr2(row.balance),
              ]}
            />
          ))}
        </View>
      ))}
    </View>
  );
};

/* EMI CALCULATOR */
const EmiCalculator = () => {
  const [amount, setAmount] = useState('');
  const [rate, setRate] = useState('');
  const [months, setMonths] = useState('12');

  const principal = numberValue(amount);
  const annualRate = numberValue(rate);
  const tenure = numberValue(months);

  const result = useMemo(() => {
    if (
      !Number.isFinite(principal) ||
      principal <= 0 ||
      !Number.isFinite(annualRate) ||
      annualRate < 0 ||
      annualRate > 100 ||
      !Number.isInteger(tenure) ||
      tenure < 1 ||
      tenure > 360
    ) {
      return null;
    }

    const monthlyRate = annualRate / 1200;

    const exactEmi =
      monthlyRate === 0
        ? principal / tenure
        : (
            principal *
            monthlyRate *
            Math.pow(1 + monthlyRate, tenure)
          ) /
          (Math.pow(1 + monthlyRate, tenure) - 1);

    const emi = toPaise(exactEmi);
    const schedule = buildSchedule(principal, monthlyRate, tenure, emi);
    const totalInterest = toPaise(
      schedule.reduce((total, row) => total + row.interest, 0)
    );
    const totalRepayment = toPaise(principal + totalInterest);

    return {
      emi,
      totalRepayment,
      totalInterest,
      principal,
      months: tenure,
      schedule,
    };
  }, [principal, annualRate, tenure]);

  const hasInput = amount !== '' || rate !== '';

  const validInputs =
    Number.isFinite(principal) &&
    principal > 0 &&
    Number.isFinite(annualRate) &&
    annualRate >= 0 &&
    annualRate <= 100 &&
    Number.isInteger(tenure) &&
    tenure >= 1 &&
    tenure <= 360;

  return (
    <View>
      <View style={s.introBox}>
        <Text style={s.introTitle}>Loan EMI Calculator</Text>
        <Text style={s.introText}>
          Enter loan amount, interest rate and repayment duration.
          EMI will be calculated automatically.
        </Text>
      </View>

      <Field
        label="Loan Amount (₹)"
        value={amount}
        onChangeText={(v) => setAmount(digits(v))}
        placeholder="Example: 300000"
      />

      <Field
        label="Interest Rate (%) per year"
        value={rate}
        onChangeText={(v) => {
          if (/^\d*(\.\d{0,2})?$/.test(v)) setRate(v);
        }}
        placeholder="Example: 9"
        decimal
      />

      <Text style={s.label}>Loan Duration</Text>

      <Choice
        value={months}
        onChange={setMonths}
        items={[
          { label: '6 Months', value: '6' },
          { label: '1 Year', value: '12' },
          { label: '2 Years', value: '24' },
          { label: '3 Years', value: '36' },
          { label: '5 Years', value: '60' },
        ]}
      />

      <Field
        label="Or enter duration in months"
        value={months}
        onChangeText={(v) => setMonths(digits(v))}
        placeholder="Example: 18"
      />

      {!hasInput || !validInputs ? (
        <View style={s.emptyBox}>
          <Text style={s.emptyTitle}>
            {hasInput ? 'Check your loan details' : 'Enter loan details'}
          </Text>
          <Text style={s.emptyText}>
            {!hasInput
              ? 'Your monthly EMI and total interest will appear here.'
              : 'Enter a valid loan amount, interest rate (0–100%) and duration (1–360 months).'}
          </Text>
        </View>
      ) : result ? (
        <>
          <View style={s.emiBox}>
            <Text style={s.emiCaption}>YOUR MONTHLY EMI</Text>
            <Text style={s.emiAmount}>{inr2(result.emi)}</Text>
            <Text style={s.emiSub}>
              {result.months} monthly payments · {annualRate}% p.a.
            </Text>
          </View>

          <View style={s.breakdown}>
            <ResultRow label="Loan Amount" value={inr(result.principal)} />
            <ResultRow label="Monthly EMI" value={inr2(result.emi)} />
            <ResultRow label="Total Interest" value={inr2(result.totalInterest)} />
            <ResultRow label="Total Repayment" value={inr2(result.totalRepayment)} highlight />
          </View>

          <Schedule rows={result.schedule} />
        </>
      ) : null}

      <Pressable
        style={s.resetBtn}
        onPress={() => {
          setAmount('');
          setRate('');
          setMonths('12');
        }}
      >
        <Text style={s.resetText}>Clear EMI Details</Text>
      </Pressable>

      <Text style={s.note}>
        EMI uses the monthly reducing-balance method. Actual lender
        repayment may differ due to fees, daily interest calculations,
        disbursement date and rounding.
      </Text>
    </View>
  );
};

/* INTEREST CALCULATOR */
const InterestCalculator = () => {
  const [mode, setMode] = useState('monthly');
  const [amount, setAmount] = useState('100000');
  const [monthlyInterest, setMonthlyInterest] = useState('900');
  const [annualRate, setAnnualRate] = useState('9');

  const principal = numberValue(amount);
  const monthlyValue = numberValue(monthlyInterest);
  const rateValue = numberValue(annualRate);

  const validAmount =
    Number.isFinite(principal) && principal > 0;

  const monthlyResult =
    validAmount &&
    Number.isFinite(monthlyValue) &&
    monthlyValue >= 0
      ? {
          monthlyPercent: (monthlyValue / principal) * 100,
          annualPercent: (monthlyValue / principal) * 1200,
          monthlyInterest: monthlyValue,
          annualInterest: monthlyValue * 12,
        }
      : null;

  const annualResult =
    validAmount &&
    Number.isFinite(rateValue) &&
    rateValue >= 0 &&
    rateValue <= 100
      ? {
          monthlyInterest: (principal * rateValue) / 1200,
          annualInterest: (principal * rateValue) / 100,
          monthlyPercent: rateValue / 12,
          annualPercent: rateValue,
        }
      : null;

  const result = mode === 'monthly' ? monthlyResult : annualResult;

  return (
    <View>
      <View style={s.introBox}>
        <Text style={s.introTitle}>Interest Calculator</Text>
        <Text style={s.introText}>
          Find the interest percentage from a monthly interest amount,
          or calculate the monthly interest from an annual rate.
        </Text>
      </View>

      <Text style={s.label}>Loan Amount (₹)</Text>
      <TextInput
        style={s.input}
        value={amount}
        onChangeText={(v) => setAmount(digits(v))}
        keyboardType="number-pad"
        placeholder="Example: 100000"
        placeholderTextColor="#94A3B8"
      />

      <Text style={s.label}>Choose calculation type</Text>

      <Choice
        value={mode}
        onChange={setMode}
        items={[
          { label: 'Monthly Amount → %', value: 'monthly' },
          { label: 'Annual % → Amount', value: 'annual' },
        ]}
      />

      {mode === 'monthly' ? (
        <Field
          label="Monthly Interest Amount (₹)"
          value={monthlyInterest}
          onChangeText={(v) => setMonthlyInterest(digits(v))}
          placeholder="Example: 900"
        />
      ) : (
        <Field
          label="Annual Interest Rate (%)"
          value={annualRate}
          onChangeText={(v) => {
            if (/^\d*(\.\d{0,2})?$/.test(v)) setAnnualRate(v);
          }}
          placeholder="Example: 9"
          decimal
        />
      )}

      {result ? (
        <View style={s.breakdown}>
          <Text style={s.resultHeading}>INTEREST DETAILS</Text>

          <ResultRow
            label="Monthly Interest"
            value={inr(result.monthlyInterest)}
            highlight
          />

          <ResultRow
            label="Monthly Interest Rate"
            value={`${result.monthlyPercent.toFixed(2)}%`}
          />

          <ResultRow
            label="Annual Interest Rate"
            value={`${result.annualPercent.toFixed(2)}%`}
          />

          <ResultRow
            label="Total Interest for 12 Months"
            value={inr(result.annualInterest)}
          />
        </View>
      ) : (
        <View style={s.emptyBox}>
          <Text style={s.emptyText}>
            Enter a valid loan amount and interest detail to calculate.
          </Text>
        </View>
      )}

      <Text style={s.note}>
        This calculator converts simple monthly interest and annual
        interest rates. It is not an EMI calculation. For bank loans,
        the EMI Calculator uses reducing-balance interest.
      </Text>
    </View>
  );
};

/* MAIN SMART TOOLS */
export default function SmartTools({ isMobile }) {
  const [active, setActive] = useState(false);
  const [tab, setTab] = useState('emi');

  return (
    <View style={s.section}>
      <Text style={s.eyebrow}>CARVIO SMART TOOLS</Text>
      <Text style={s.title}>Plan your vehicle finance</Text>

      <Pressable
        onPress={() => {
          setTab('emi');
          setActive(true);
        }}
        style={({ pressed }) => [
          s.tile,
          pressed && { opacity: 0.85 },
        ]}
        accessibilityRole="button"
        accessibilityLabel="Open Loan and EMI Calculator"
      >
        <View style={s.tileTopRow}>
          <View style={s.iconCircle}>
            <Text style={s.iconText}>💳</Text>
          </View>
          <View style={s.pill}>
            <Text style={s.pillText}>FINANCE</Text>
          </View>
        </View>

        <Text style={s.tileTitle}>Loan & EMI Calculator</Text>
        {!isMobile ? (
          <Text style={s.tileSub}>
            Calculate EMI and interest amount
          </Text>
        ) : null}
      </Pressable>

      <Sheet
        visible={active}
        onClose={() => setActive(false)}
      >
        <Choice
          value={tab}
          onChange={setTab}
          items={[
            { label: 'EMI Calculator', value: 'emi' },
            { label: 'Interest Calculator', value: 'interest' },
          ]}
        />

        {tab === 'emi' ? <EmiCalculator /> : <InterestCalculator />}
      </Sheet>
    </View>
  );
}

/* STYLES */
const s = StyleSheet.create({
  section: {
    marginTop: 22,
    width: '100%',
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.5,
    color: BLUE,
  },
  title: {
    fontSize: 18,
    fontWeight: '900',
    color: '#12224F',
    marginTop: 3,
    marginBottom: 10,
  },
  tile: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    alignItems: 'flex-start',
  },
  tileTopRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: '#FFFBEB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: {
    fontSize: 20,
  },
  tileTitle: {
    marginTop: 10,
    fontSize: 14,
    fontWeight: '800',
    color: NAVY,
  },
  tileSub: {
    marginTop: 4,
    fontSize: 11,
    color: '#64748B',
  },
  pill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: '#FFFBEB',
  },
  pillText: {
    fontSize: 9,
    fontWeight: '900',
    color: '#D97706',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15,28,69,0.58)',
    justifyContent: 'flex-end',
  },
  kav: {
    flex: 1,
    width: '100%',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  sheet: {
    width: '100%',
    maxWidth: 520,
    height: '92%',
    maxHeight: '92%',
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 18,
    paddingTop: 8,
    overflow: 'hidden',
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    marginBottom: 8,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2F8',
  },
  backBtn: {
    minWidth: 55,
    paddingVertical: 5,
  },
  backText: {
    color: BLUE,
    fontSize: 14,
    fontWeight: '800',
  },
  heading: {
    flex: 1,
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '900',
    color: NAVY,
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#475569',
  },
  scroll: {
    flex: 1,
    width: '100%',
  },
  scrollContent: {
    paddingBottom: 40,
  },
  introBox: {
    marginTop: 14,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#F1F5FF',
  },
  introTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: NAVY,
  },
  introText: {
    marginTop: 4,
    fontSize: 11,
    lineHeight: 17,
    color: '#64748B',
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
    marginTop: 14,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 15,
    fontWeight: '800',
    color: NAVY,
    backgroundColor: '#FFFFFF',
  },
  choiceRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginTop: 8,
    marginBottom: 8,
  },
  choice: {
    flexGrow: 1,
    paddingVertical: 10,
    paddingHorizontal: 9,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  choiceActive: {
    borderColor: BLUE,
    backgroundColor: '#EAF1FF',
  },
  choiceText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    textAlign: 'center',
  },
  choiceTextActive: {
    color: BLUE,
  },
  emptyBox: {
    marginTop: 18,
    padding: 15,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  emptyTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: NAVY,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 11,
    lineHeight: 17,
    color: '#64748B',
    textAlign: 'center',
  },
  emiBox: {
    marginTop: 18,
    backgroundColor: NAVY,
    borderRadius: 16,
    padding: 17,
    alignItems: 'center',
  },
  emiCaption: {
    fontSize: 10,
    color: '#C9D4EE',
    fontWeight: '800',
  },
  emiAmount: {
    fontSize: 30,
    fontWeight: '900',
    color: '#FFFFFF',
    marginTop: 5,
  },
  emiSub: {
    fontSize: 11,
    color: '#A9C7FF',
    marginTop: 4,
  },
  breakdown: {
    marginTop: 14,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  resultHeading: {
    fontSize: 11,
    fontWeight: '900',
    color: NAVY,
    paddingVertical: 10,
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: '#E8EDF5',
  },
  resultLabel: {
    flex: 1,
    fontSize: 12,
    color: '#475569',
  },
  resultValue: {
    fontSize: 12,
    fontWeight: '700',
    color: NAVY,
    textAlign: 'right',
  },
  resultLabelBold: {
    flex: 1,
    fontSize: 12,
    fontWeight: '800',
    color: NAVY,
  },
  resultValueBold: {
    fontSize: 12,
    fontWeight: '900',
    color: GREEN,
    textAlign: 'right',
  },
  resetBtn: {
    marginTop: 14,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    alignItems: 'center',
  },
  resetText: {
    fontSize: 12,
    fontWeight: '800',
    color: BLUE,
  },
  note: {
    marginTop: 12,
    marginBottom: 15,
    fontSize: 10,
    lineHeight: 16,
    color: '#64748B',
  },
  scheduleTitle: {
    marginTop: 18,
    fontSize: 14,
    fontWeight: '900',
    color: NAVY,
  },
  table: {
    marginTop: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  yearBar: {
    backgroundColor: '#F0AD00',
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  yearText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
  },
  tRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
    paddingHorizontal: 8,
    gap: 6,
    borderTopWidth: 1,
    borderTopColor: '#E8EDF5',
    backgroundColor: '#FFFFFF',
  },
  tRowShaded: {
    backgroundColor: '#F1F5F9',
  },
  tRowHeader: {
    backgroundColor: '#EAF1FF',
  },
  tCell: {
    flex: 1,
    fontSize: 11,
    color: NAVY,
    textAlign: 'right',
  },
  tCellMonth: {
    flex: 0,
    width: 28,
    textAlign: 'left',
  },
  tHeadText: {
    fontWeight: '800',
  },
});