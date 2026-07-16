import React from 'react';
import { View, TouchableOpacity, ActivityIndicator } from 'react-native';
import { List, Check, CheckSquare, Square } from 'lucide-react-native';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Text } from '../../../components/ui/text';
import { IMealLog, IDailySummary } from '../../../hooks/useLogMeal';
import { cn } from '../../../lib/utils';

interface InteractiveConfirmationsViewProps {
  dailySummary: IDailySummary | undefined;
  isLoadingSummary: boolean;
  isCorrectingMeal: boolean;
  toggleFlag: (meal: IMealLog, flagName: string) => void;
}

export function InteractiveConfirmationsView({
  dailySummary,
  isLoadingSummary,
  isCorrectingMeal,
  toggleFlag,
}: InteractiveConfirmationsViewProps) {
  if (isLoadingSummary) {
    return (
      <View className="py-6 justify-center items-center">
        <ActivityIndicator size="small" color="#00e676" />
      </View>
    );
  }

  const meals = dailySummary?.meals || [];

  if (meals.length === 0) {
    return (
      <Card glow="platinum" className="mb-8">
        <CardContent className="py-8 items-center justify-center">
          <Text className="text-muted-foreground text-xs font-black tracking-widest uppercase">
            No entries registered today
          </Text>
        </CardContent>
      </Card>
    );
  }

  return (
    <View className="space-y-4">
      <View className="flex-row items-center mb-2">
        <List size={13} color="#fafafa" style={{ marginRight: 6 }} />
        <Text className="font-black text-xs tracking-widest text-muted-foreground uppercase">
          Daily Entry Timeline
        </Text>
      </View>

      {meals.map((meal) => {
        const macros = meal.corrected && meal.userOverriddenMacros ? meal.userOverriddenMacros : meal.estimatedMacros;
        const flags = meal.correctionFlags || {
          brushed_with_ghee: false,
          restaurant_oily: false,
          large_portion: false,
          extra_protein: false,
        };

        return (
          <Card key={meal._id} glow="platinum" className="mb-4">
            <CardHeader className="pb-3 border-b border-border/40 mb-3">
              <View className="flex-row justify-between items-center">
                <View>
                  <CardTitle className="text-base">{meal.mealName}</CardTitle>
                  <CardDescription>
                    Registered at {new Date(meal.loggedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </CardDescription>
                </View>
                {meal.corrected && (
                  <View className="bg-primary/10 border border-primary/30 px-2.5 py-0.5 rounded-none flex-row items-center">
                    <Check size={10} color="#00e676" style={{ marginRight: 4 }} />
                    <Text className="text-[10px] text-primary font-black tracking-widest uppercase">Adjusted</Text>
                  </View>
                )}
              </View>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Macro Ledger Grid */}
              <View className="flex-row space-x-3 bg-secondary/30 border border-border/40 p-3 rounded-none justify-around">
                <View className="items-center">
                  <Text className="text-[9px] text-muted-foreground tracking-wider uppercase font-bold">Kcal</Text>
                  <Text className="font-black text-foreground mt-0.5">{macros.calories}</Text>
                </View>
                <View className="items-center">
                  <Text className="text-[9px] text-muted-foreground tracking-wider uppercase font-bold">Prot</Text>
                  <Text className="font-black text-primary mt-0.5">{macros.protein}g</Text>
                </View>
                <View className="items-center">
                  <Text className="text-[9px] text-muted-foreground tracking-wider uppercase font-bold">Carb</Text>
                  <Text className="font-black text-foreground mt-0.5">{macros.carbs}g</Text>
                </View>
                <View className="items-center">
                  <Text className="text-[9px] text-muted-foreground tracking-wider uppercase font-bold">Fat</Text>
                  <Text className="font-black text-foreground mt-0.5">{macros.fats}g</Text>
                </View>
              </View>

              {/* Correction Flags Grid */}
              <Text className="text-[9px] font-black tracking-widest text-muted-foreground uppercase mt-1">
                Correction Parameter Adjustments:
              </Text>
              <View className="flex-row flex-wrap gap-2">
                <TouchableOpacity
                  onPress={() => toggleFlag(meal, 'brushed_with_ghee')}
                  className={cn(
                    'px-3 py-2 rounded-none border transition-all duration-150 flex-row items-center',
                    flags.brushed_with_ghee
                      ? 'bg-primary border-primary'
                      : 'bg-input border-border/80'
                  )}
                >
                  {flags.brushed_with_ghee ? (
                    <CheckSquare size={11} color="#000000" style={{ marginRight: 5 }} />
                  ) : (
                    <Square size={11} color="#8a8a93" style={{ marginRight: 5 }} />
                  )}
                  <Text
                    className={cn(
                      'text-[10px] font-black tracking-wider uppercase',
                      flags.brushed_with_ghee ? 'text-black' : 'text-foreground'
                    )}
                  >
                    Ghee/Butter
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => toggleFlag(meal, 'restaurant_oily')}
                  className={cn(
                    'px-3 py-2 rounded-none border transition-all duration-150 flex-row items-center',
                    flags.restaurant_oily
                      ? 'bg-primary border-primary'
                      : 'bg-input border-border/80'
                  )}
                >
                  {flags.restaurant_oily ? (
                    <CheckSquare size={11} color="#000000" style={{ marginRight: 5 }} />
                  ) : (
                    <Square size={11} color="#8a8a93" style={{ marginRight: 5 }} />
                  )}
                  <Text
                    className={cn(
                      'text-[10px] font-black tracking-wider uppercase',
                      flags.restaurant_oily ? 'text-black' : 'text-foreground'
                    )}
                  >
                    Restaurant Oily
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => toggleFlag(meal, 'large_portion')}
                  className={cn(
                    'px-3 py-2 rounded-none border transition-all duration-150 flex-row items-center',
                    flags.large_portion
                      ? 'bg-primary border-primary'
                      : 'bg-input border-border/80'
                  )}
                >
                  {flags.large_portion ? (
                    <CheckSquare size={11} color="#000000" style={{ marginRight: 5 }} />
                  ) : (
                    <Square size={11} color="#8a8a93" style={{ marginRight: 5 }} />
                  )}
                  <Text
                    className={cn(
                      'text-[10px] font-black tracking-wider uppercase',
                      flags.large_portion ? 'text-black' : 'text-foreground'
                    )}
                  >
                    Large Portion
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => toggleFlag(meal, 'extra_protein')}
                  className={cn(
                    'px-3 py-2 rounded-none border transition-all duration-150 flex-row items-center',
                    flags.extra_protein
                      ? 'bg-primary border-primary'
                      : 'bg-input border-border/80'
                  )}
                >
                  {flags.extra_protein ? (
                    <CheckSquare size={11} color="#000000" style={{ marginRight: 5 }} />
                  ) : (
                    <Square size={11} color="#8a8a93" style={{ marginRight: 5 }} />
                  )}
                  <Text
                    className={cn(
                      'text-[10px] font-black tracking-wider uppercase',
                      flags.extra_protein ? 'text-black' : 'text-foreground'
                    )}
                  >
                    Extra Protein
                  </Text>
                </TouchableOpacity>
              </View>
            </CardContent>
          </Card>
        );
      })}
    </View>
  );
}
