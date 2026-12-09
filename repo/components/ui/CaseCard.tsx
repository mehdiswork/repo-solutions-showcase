import React from "react";
import {
  StyleProp,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { BRAND, FONT, RADII, SPACING, statusColor } from "@/constants/theme";
import {
  CasePresentationSource,
  presentCase,
} from "@/lib/casePresentation";

type CaseCardProps = {
  source: CasePresentationSource;
  onPress?: () => void;
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  pickupPlaceholder?: string;
  showAdditionalDates?: boolean;
};

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  label: string;
  value: string;
}) {
  return (
    <View style={styles.detailRow}>
      <Ionicons name={icon} size={15} color={BRAND.textSecondary} />
      <Text style={styles.detailText} selectable>
        <Text style={styles.detailLabel}>{label}: </Text>
        {value}
      </Text>
    </View>
  );
}

/** The single case-card layout used by every mobile role and list. */
export default function CaseCard({ source, onPress, children, style, pickupPlaceholder = 'Not recorded', showAdditionalDates = false }: CaseCardProps) {
  const details = presentCase(source);
  const tone = statusColor(details.status);

  const content = (
    <View style={[styles.card, { borderLeftColor: tone.fg }, style]}>
      <View style={styles.header}>
        <View style={styles.identity}>
          <Text style={styles.reference} numberOfLines={1}>{details.reference}</Text>
          <Text style={styles.jobType} numberOfLines={1}>{details.jobType}</Text>
        </View>
        <View style={[styles.badge, { backgroundColor: tone.bg }]}>
          <View style={[styles.badgeDot, { backgroundColor: tone.fg }]} />
          <Text style={[styles.badgeText, { color: tone.fg }]} numberOfLines={1}>
            {details.status}
          </Text>
        </View>
      </View>

      <Text style={styles.vehicle} numberOfLines={2}>{details.vehicle}</Text>
      <DetailRow icon="barcode-outline" label="VIN Number" value={details.vin} />
      <DetailRow icon="car-outline" label="Tag Number" value={details.tagNumber} />

      <DetailRow icon="calendar-outline" label="Pickup Date" value={details.date === '—' ? pickupPlaceholder : details.date} />
      <DetailRow icon="time-outline" label="Pickup Time" value={details.time === '—' ? pickupPlaceholder : details.time} />

      {showAdditionalDates && details.additionalDates.map((item) => (
        <DetailRow
          key={`${item.label}-${item.date}`}
          icon="calendar-number-outline"
          label={item.label}
          value={[item.date, item.time].filter((part) => part && part !== "—").join("  ") || "—"}
        />
      ))}

      {children ? <View style={styles.children}>{children}</View> : null}
    </View>
  );

  return onPress ? (
    <TouchableOpacity activeOpacity={0.78} onPress={onPress}>
      {content}
    </TouchableOpacity>
  ) : content;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: BRAND.surface,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: BRAND.border,
    borderLeftWidth: 4,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: SPACING.sm,
  },
  identity: { flex: 1 },
  reference: { fontFamily: FONT.bold, fontSize: 15, color: BRAND.textPrimary },
  jobType: { fontFamily: FONT.regular, fontSize: 12, color: BRAND.textSecondary, marginTop: 2 },
  badge: {
    maxWidth: "48%",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderRadius: RADII.pill,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  badgeDot: { width: 6, height: 6, borderRadius: 3 },
  badgeText: { flexShrink: 1, fontFamily: FONT.semibold, fontSize: 11 },
  vehicle: {
    fontFamily: FONT.semibold,
    fontSize: 16,
    color: BRAND.textPrimary,
    marginTop: SPACING.md,
    marginBottom: 2,
  },
  detailRow: { flexDirection: "row", alignItems: "flex-start", gap: 7, marginTop: 7 },
  detailText: { flexShrink: 1, fontFamily: FONT.regular, fontSize: 12, color: BRAND.textSecondary },
  detailLabel: { fontFamily: FONT.medium, color: BRAND.textPrimary },
  children: { marginTop: SPACING.md },
});
