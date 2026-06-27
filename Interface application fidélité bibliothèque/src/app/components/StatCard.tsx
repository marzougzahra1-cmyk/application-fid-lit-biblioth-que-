import React from 'react';
import { Card } from './Card';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  iconBgColor?: string;
}

export function StatCard({ title, value, icon, trend, iconBgColor = 'bg-[#3B82F6]' }: StatCardProps) {
  return (
    <Card className="hover:shadow-md transition-shadow duration-200">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-[#6B7280] mb-1">{title}</p>
          <p className="text-3xl font-bold text-[#1F2937] mb-2">{value}</p>
          {trend && (
            <div className="flex items-center gap-1">
              <span className={`text-sm font-medium ${trend.isPositive ? 'text-green-600' : 'text-red-600'}`}>
                {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
              </span>
              <span className="text-xs text-[#9CA3AF]">vs mois dernier</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-xl ${iconBgColor} bg-opacity-10`}>
          <div className={`text-[#1E3A8A]`}>
            {icon}
          </div>
        </div>
      </div>
    </Card>
  );
}
