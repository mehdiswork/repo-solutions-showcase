import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { BRAND, FONT } from '@/constants/theme';
import { formatCompanyDate } from '@/lib/companyTime';
import type { PayrollLedger } from '@/lib/payrollLedger';

const money = (amount: number) => '$' + amount.toFixed(2);
export default function PayrollLedgerHistory({ data, showSummary = true }: { data: PayrollLedger; showSummary?: boolean }) {
  const [limit, setLimit] = useState(20);
  return <View style={{ gap: 12, padding: 16, backgroundColor: BRAND.surface, borderRadius: 16, marginBottom: 16 }}>
    <Text style={{ fontFamily: FONT.bold, color: BRAND.textPrimary, fontSize: 17 }}>Overall Payroll Balance &amp; History</Text>
    {showSummary ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>
      {([['Earned', data.summary.totalEarnings], ['Paid', data.summary.totalPaid], ['Deductions', data.summary.totalDeductions], ['Pending', data.summary.pendingSettlement]] as const).map(([title, amount]) => <View key={title} style={{ minWidth: '40%', flex: 1 }}><Text style={{ color: BRAND.textSecondary }}>{title}</Text><Text style={{ fontFamily: FONT.semibold, color: BRAND.textPrimary, fontSize: 18 }}>{money(amount)}</Text></View>)}
    </View> : data.summary.totalDeductions > 0 ? <Text style={{ color: BRAND.textSecondary }}>Total deductions: {money(data.summary.totalDeductions)}</Text> : null}
    <Text style={{ color: BRAND.textSecondary, fontSize: 13 }}>All periods. Payments and deductions settle your overall earned balance.</Text>
    {data.summary.needsReview && <Text accessibilityRole="alert" style={{ color: BRAND.warning, fontSize: 13 }}>Some payroll records need admin review before payment.</Text>}
    {!!data.summary.legacyManualPaid && <Text style={{ color: BRAND.textSecondary, fontSize: 13 }}>Historical payments without a linked pay period: {money(data.summary.legacyManualPaid)}. These remain separate from this balance.</Text>}
    {data.ledger.slice(0, limit).map(entry => <View key={entry.id} style={{ borderTopWidth: 1, borderColor: BRAND.border, paddingTop: 10, gap: 4 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}><Text style={{ flex: 1, color: BRAND.textPrimary, fontFamily: FONT.medium }}>{entry.description}</Text><Text style={{ color: entry.signedAmount === 0 ? BRAND.textSecondary : entry.signedAmount < 0 ? BRAND.danger : BRAND.success }}>{entry.signedAmount === 0 ? '' : entry.signedAmount < 0 ? '−' : '+'}{money(entry.amount)}</Text></View>
      <Text style={{ color: BRAND.textSecondary, fontSize: 12 }}>{formatCompanyDate(entry.date, data.timeZone)} · Balance: {money(entry.runningBalance)}</Text>
      {!!entry.paymentMethod && <Text style={{ color: BRAND.textSecondary, fontSize: 12 }}>{entry.paymentMethod}</Text>}
      {!!entry.reason && entry.reason !== entry.description && <Text style={{ color: BRAND.textSecondary, fontSize: 12 }}>{entry.reason}</Text>}
      {!!entry.reference && <Text style={{ color: BRAND.textSecondary, fontSize: 12 }}>{entry.reference}</Text>}
      {!!entry.notes && <Text style={{ color: BRAND.textSecondary, fontSize: 12 }}>{entry.notes}</Text>}
    </View>)}
    {limit < data.ledger.length && <TouchableOpacity accessibilityRole="button" onPress={() => setLimit(value => value + 20)} style={{ paddingVertical: 12 }}><Text style={{ color: BRAND.primary }}>Show more transactions</Text></TouchableOpacity>}
  </View>;
}
