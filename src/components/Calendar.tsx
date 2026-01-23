import React from 'react';
import {
    format,
    startOfMonth,
    endOfMonth,
    startOfWeek,
    endOfWeek,
    eachDayOfInterval,
    isSameMonth,
    isSameDay,
    addMonths,
    subMonths
} from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface CalendarProps {
    currentDate: Date;
    onDateChange: (date: Date) => void;
    onDayClick?: (date: Date) => void;
    selectedDate?: Date;
    renderDayContent?: (date: Date) => React.ReactNode;
}

export const Calendar: React.FC<CalendarProps> = ({
    currentDate,
    onDateChange,
    onDayClick,
    selectedDate,
    renderDayContent
}) => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const days = eachDayOfInterval({ start: startDate, end: endDate });

    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const prevMonth = () => onDateChange(subMonths(currentDate, 1));
    const nextMonth = () => onDateChange(addMonths(currentDate, 1));

    return (
        <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 p-6 transition-colors">
            <div className="flex items-center justify-between mb-8">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    {format(currentDate, 'MMMM yyyy')}
                </h2>
                <div className="flex gap-2">
                    <button
                        onClick={prevMonth}
                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full text-slate-600 dark:text-slate-400 transition-colors"
                    >
                        <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                        onClick={nextMonth}
                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full text-slate-600 dark:text-slate-400 transition-colors"
                    >
                        <ChevronRight className="w-5 h-5" />
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-7 mb-4">
                {weekDays.map(day => (
                    <div key={day} className="text-center text-sm font-medium text-slate-400 dark:text-slate-500">
                        {day}
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-7 gap-y-4 gap-x-2">
                {days.map(day => {
                    const isCurrentMonth = isSameMonth(day, monthStart);
                    const isToday = isSameDay(day, new Date());
                    const isSelected = selectedDate ? isSameDay(day, selectedDate) : false;

                    return (
                        <div
                            key={day.toString()}
                            onClick={() => onDayClick?.(day)}
                            className={`min-h-[80px] rounded-xl p-2 relative group transition-all
                ${!isCurrentMonth ? 'opacity-30' : 'hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer'}
                ${isToday ? 'bg-primary-50 dark:bg-primary-900/30 ring-1 ring-primary-200 dark:ring-primary-700' : ''}
                ${isSelected ? 'bg-primary-50 dark:bg-primary-900/30 ring-2 ring-primary-500' : ''}
              `}
                        >
                            <div className={`
                text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full mb-1
                ${isToday ? 'bg-primary-600 text-white' : isSelected ? 'bg-primary-100 dark:bg-primary-800 text-primary-700 dark:text-primary-200' : 'text-slate-700 dark:text-slate-300'}
              `}>
                                {format(day, 'd')}
                            </div>

                            {renderDayContent && renderDayContent(day)}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
