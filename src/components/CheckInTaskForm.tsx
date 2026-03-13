"use client";

import { CheckInTaskInput } from "@/lib/domain/checkInTask";

type Props = {
  values: CheckInTaskInput;
  onChange: (values: CheckInTaskInput) => void;
  error?: string;
};

export function CheckInTaskForm({ values, onChange, error }: Props) {
  function set(partial: Partial<CheckInTaskInput>) {
    onChange({ ...values, ...partial });
  }

  return (
    <div className="space-y-4">
      {error && (
        <div
          role="alert"
          className="bg-red-50 border border-red-300 text-red-700 text-sm rounded-lg px-4 py-3"
        >
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          タスク名 <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={values.title}
          onChange={(e) => set({ title: e.target.value })}
          placeholder="例: 出席"
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          アイコン（絵文字）
        </label>
        <input
          type="text"
          value={values.icon}
          onChange={(e) => set({ icon: e.target.value })}
          placeholder="例: 🏫"
          className="w-24 border border-gray-300 rounded-lg px-3 py-2 text-center text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            付与ポイント
          </label>
          <input
            type="number"
            min="0"
            value={values.pointAmount}
            onChange={(e) => set({ pointAmount: parseInt(e.target.value, 10) || 0 })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            1日の上限
          </label>
          <input
            type="number"
            min="1"
            value={values.dailyLimit}
            onChange={(e) => set({ dailyLimit: parseInt(e.target.value, 10) || 1 })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            表示開始時刻
          </label>
          <input
            type="time"
            value={values.displayStartTime}
            onChange={(e) => set({ displayStartTime: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            表示終了時刻
          </label>
          <input
            type="time"
            value={values.displayEndTime}
            onChange={(e) => set({ displayEndTime: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <label className="flex items-center gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={values.isAttendance}
          onChange={(e) => set({ isAttendance: e.target.checked })}
          className="w-4 h-4 accent-blue-600"
        />
        <div>
          <p className="text-sm text-gray-700">出席にカウントする</p>
          <p className="text-xs text-gray-400">
            このタスクを達成した日を出席カレンダーに記録
          </p>
        </div>
      </label>
    </div>
  );
}
