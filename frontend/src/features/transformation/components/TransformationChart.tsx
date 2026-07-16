import React from 'react';
import { View, Dimensions } from 'react-native';
import Svg, { Path, Circle, Text as SvgText, Line, G } from 'react-native-svg';
import { Text } from '../../../components/ui/text';
import { ITransformationPlan } from '../../../hooks/useGeneratePlan';
import { useUserPrefsStore } from '../../../store/useUserPrefsStore';

interface TransformationChartProps {
  activePlan: ITransformationPlan;
}

export function TransformationChart({ activePlan }: TransformationChartProps) {
  const chartColors = {
    gridLine: '#18181b',
    gridText: '#71717a',
    curve: '#00e676',
    pointFill: '#050505',
    pointText: '#ffffff',
  };

  const width = Dimensions.get('window').width - 40;
  const height = 160;

  const paddingLeft = 32;
  const paddingRight = 16;
  const paddingTop = 20;
  const paddingBottom = 20;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  const { currentWeight, targetWeight, milestones, estimatedWeeks } = activePlan;

  // Flatten points: Week 0 starts at currentWeight, followed by milestones
  const points = [
    { week: 0, weight: currentWeight },
    ...milestones.map((m) => ({ week: m.week, weight: m.weightTarget })),
  ];

  // Boundaries calculation
  const allWeights = points.map((p) => p.weight);
  const minWeight = Math.min(...allWeights) - 2;
  const maxWeight = Math.max(...allWeights) + 2;
  const weightRange = maxWeight - minWeight;

  const maxWeek = estimatedWeeks || 4;

  // Calculate day of journey progress
  const { journeyStartDate } = useUserPrefsStore();
  let dayOfJourney = 1;
  let currentWeekFloat = 0;
  let hasStarted = false;

  try {
    const start = new Date(journeyStartDate);
    if (!isNaN(start.getTime())) {
      const today = new Date();
      start.setHours(0, 0, 0, 0);
      today.setHours(0, 0, 0, 0);
      const diffTime = today.getTime() - start.getTime();
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
      dayOfJourney = diffDays;
      currentWeekFloat = Math.max(0, (diffDays - 1) / 7);
      hasStarted = diffDays >= 1;
    }
  } catch (err) {
    console.error('Error calculating day of journey:', err);
  }

  // Coordinate mapping helper
  const getCoords = (week: number, weight: number) => {
    const x = paddingLeft + (week / maxWeek) * chartWidth;
    // Y is inverted (0 is top, height is bottom)
    const y = paddingTop + ((maxWeight - weight) / weightRange) * chartHeight;
    return { x, y };
  };

  // Build path string
  let pathD = '';
  points.forEach((pt, index) => {
    const { x, y } = getCoords(pt.week, pt.weight);
    if (index === 0) {
      pathD = `M ${x} ${y}`;
    } else {
      pathD += ` L ${x} ${y}`;
    }
  });

  // Grid line weights (ticks)
  const gridLevels = [
    maxWeight - 1,
    minWeight + weightRange / 2,
    minWeight + 1,
  ];

  return (
    <View className="bg-background border border-border p-3 w-full">
      <Text className="text-[9px] font-black tracking-widest text-primary uppercase mb-3 px-1">
        📈 Target Weight Curve Projection
      </Text>

      <Svg width={width} height={height}>
        {/* Horizontal Gridlines */}
        {gridLevels.map((lvl, index) => {
          const y = paddingTop + ((maxWeight - lvl) / weightRange) * chartHeight;
          return (
            <G key={`grid-${index}`}>
              <Line
                x1={paddingLeft}
                y1={y}
                x2={width - paddingRight}
                y2={y}
                stroke={chartColors.gridLine}
                strokeWidth="1"
                strokeDasharray="4, 4"
              />
              <SvgText
                x={paddingLeft - 6}
                y={y + 3}
                fill={chartColors.gridText}
                fontSize="8"
                fontWeight="bold"
                textAnchor="end"
              >
                {Math.round(lvl)}
              </SvgText>
            </G>
          );
        })}

        {/* Dynamic Weight Slope Path */}
        {pathD ? (
          <Path
            d={pathD}
            fill="none"
            stroke={chartColors.curve}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : null}

        {/* Today's Timeline Position Indicator */}
        {hasStarted && currentWeekFloat <= maxWeek ? (() => {
          const todayX = paddingLeft + (currentWeekFloat / maxWeek) * chartWidth;
          return (
            <G key="today-indicator">
              <Line
                x1={todayX}
                y1={paddingTop}
                x2={todayX}
                y2={height - paddingBottom}
                stroke={chartColors.curve}
                strokeWidth="1.2"
                strokeDasharray="3, 3"
              />
              <SvgText
                x={todayX}
                y={paddingTop - 6}
                fill={chartColors.curve}
                fontSize="8"
                fontWeight="black"
                textAnchor="middle"
              >
                {dayOfJourney > 0 ? `Today (Day ${dayOfJourney})` : 'Starts Tomorrow'}
              </SvgText>
            </G>
          );
        })() : null}

        {/* Milestone Plot Points */}
        {points.map((pt, index) => {
          const { x, y } = getCoords(pt.week, pt.weight);
          const isGoal = pt.week === maxWeek;

          return (
            <G key={`point-${index}`}>
              <Circle
                cx={x}
                cy={y}
                r={isGoal ? 5 : 3.5}
                fill={isGoal ? chartColors.curve : chartColors.pointFill}
                stroke={chartColors.curve}
                strokeWidth={isGoal ? 1.5 : 2}
              />
              
              {/* Target Weight above dot */}
              {(index === 0 || isGoal || index === Math.round(points.length / 2)) && (
                <SvgText
                  x={x}
                  y={y - 8}
                  fill={chartColors.pointText}
                  fontSize="8"
                  fontWeight="black"
                  textAnchor="middle"
                >
                  {pt.weight}
                </SvgText>
              )}

              {/* Week Label below dot */}
              {(pt.week === 0 || isGoal || pt.week % 4 === 0) && (
                <SvgText
                  x={x}
                  y={height - 4}
                  fill={chartColors.gridText}
                  fontSize="7.5"
                  fontWeight="black"
                  textAnchor="middle"
                >
                  {pt.week === 0 ? 'Start' : `W${pt.week}`}
                </SvgText>
              )}
            </G>
          );
        })}
      </Svg>
    </View>
  );
}
