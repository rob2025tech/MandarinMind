import React from 'react';
import { View, Text } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Colors } from '@/constants/Colors';
import { Fonts } from '@/constants/Typography';

interface ProgressRingProps {
  size: number;
  strokeWidth: number;
  progress: number; // 0-1
  color: string;
  label: string;
  value: number | string;
  backgroundColor?: string;
}

export function ProgressRing({
  size,
  strokeWidth,
  progress,
  color,
  label,
  value,
  backgroundColor = Colors.surface,
}: ProgressRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - progress * circumference;

  return (
    <View style={{ alignItems: 'center', gap: 6 }}>
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={size} height={size} style={{ position: 'absolute' }}>
          <Circle
            stroke={backgroundColor}
            fill="none"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={strokeWidth}
          />
          <Circle
            stroke={color}
            fill="none"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={strokeWidth}
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            rotation="-90"
            origin={`${size / 2}, ${size / 2}`}
          />
        </Svg>
        <Text
          style={{
            color: Colors.textPrimary,
            fontSize: size * 0.28,
            fontFamily: Fonts.bold,
            fontVariant: ['tabular-nums'],
          }}
          selectable
        >
          {value}
        </Text>
      </View>
      <Text style={{ color: color, fontSize: 12, fontFamily: Fonts.medium }}>
        {label}
      </Text>
    </View>
  );
}
