import React from 'react';
import { View, Text } from 'react-native';
import Svg, { Polyline, Circle, Line } from 'react-native-svg';
import { Colors } from '@/constants/Colors';
import { Fonts } from '@/constants/Typography';

interface PerformanceChartProps {
  data: { date: string; accuracy: number }[];
}

export function PerformanceChart({ data }: PerformanceChartProps) {
  const width = 280;
  const height = 100;
  const padding = 20;
  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2;

  const maxVal = 100;
  const points = data.map((d, i) => {
    const x = padding + (i / Math.max(data.length - 1, 1)) * chartWidth;
    const y = padding + chartHeight - (d.accuracy / maxVal) * chartHeight;
    return { x, y, accuracy: d.accuracy };
  });

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');
  const dayLabels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  return (
    <View
      style={{
        backgroundColor: Colors.surface,
        borderRadius: 16,
        borderCurve: 'continuous',
        padding: 16,
      }}
    >
      <Text
        style={{
          color: Colors.textPrimary,
          fontSize: 14,
          fontFamily: Fonts.semiBold,
          marginBottom: 8,
        }}
      >
        Recent Performance
      </Text>
      <View style={{ alignItems: 'center' }}>
        <Svg width={width} height={height}>
          {/* Grid lines */}
          {[0, 25, 50, 75, 100].map((val) => {
            const y = padding + chartHeight - (val / maxVal) * chartHeight;
            return (
              <Line
                key={val}
                x1={padding}
                y1={y}
                x2={width - padding}
                y2={y}
                stroke={Colors.border}
                strokeWidth={0.5}
                strokeDasharray="4,4"
              />
            );
          })}
          {/* Line */}
          {points.length > 1 && (
            <Polyline
              points={polylinePoints}
              fill="none"
              stroke={Colors.primary}
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
          {/* Data points */}
          {points.map((p, i) => (
            <Circle
              key={i}
              cx={p.x}
              cy={p.y}
              r={p.accuracy > 0 ? 4 : 0}
              fill={Colors.primary}
            />
          ))}
        </Svg>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            width: chartWidth,
            marginLeft: padding,
          }}
        >
          {data.map((d, i) => (
            <Text
              key={i}
              style={{ color: Colors.textSecondary, fontSize: 10, fontFamily: Fonts.regular }}
            >
              {dayLabels[i] || ''}
            </Text>
          ))}
        </View>
      </View>
    </View>
  );
}
