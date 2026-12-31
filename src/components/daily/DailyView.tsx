"use client"

import React, { useEffect, useState } from "react"
import { useDailyPage } from "@/hooks/useDailyPage"
import { useAutoGoogleCalendarSync } from "@/hooks/useGoogleCalendar"
import { AddDailyEntryCard } from "./ui/AddDailyEntryCard"
import { PrioritiesList } from "./ui/PrioritiesList"
import { DailyTodos } from "./ui/DailyTodos"
import { Timetable } from "./ui/Timetable"
import { DailyReflections } from "./ui/DailyReflections"
import { DailyPics } from "./ui/DailyPics"
import { format } from "date-fns"
import { Clock, Calendar, Plus } from "lucide-react"
import { HeaderPage } from "@/components/ui/HeaderPage"

export function DailyView(): React.JSX.Element {
  const dailyData = useDailyPage()
  const googleSync = useAutoGoogleCalendarSync()
  const { baseDate, handlePrevDay, handleNextDay, handleGoToToday } = dailyData
  const [showAddForm, setShowAddForm] = useState(false)

  // Update document title for client-side SEO
  useEffect(() => {
    document.title = "Daily Flow - SansOS Workspace"
  }, [])

  return (
    <div className="mx-auto max-w-7xl gap-6 flex flex-col py-4 animate-in fade-in duration-200">
      <HeaderPage
        title="Daily Flow"
        icon={<Clock className="h-7 w-7 text-primary shrink-0" />}
        description={
          <div className="flex items-center gap-1.5 mt-1">
            <Calendar className="h-4 w-4 text-primary" />
            <span>
              Active Date: <span className="font-semibold text-foreground" suppressHydrationWarning>{format(baseDate, "MMMM d, yyyy")}</span>
            </span>
          </div>
        }
        showNavigation
        onPrevious={handlePrevDay}
        onNext={handleNextDay}
        onToday={handleGoToToday}
        prevLabel="Previous Day"
        nextLabel="Next Day"
      />

      {/* Unified Add Card */}
      {!showAddForm ? (
        <div className="flex justify-start">
          <button
            type="button"
            onClick={() => setShowAddForm(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/95 hover:scale-[1.02] active:scale-95"
          >
            <Plus className="h-4 w-4 text-primary-foreground" />
            <span>Add Flow Item</span>
          </button>
        </div>
      ) : (
        <AddDailyEntryCard
          entryTitle={dailyData.entryTitle}
          setEntryTitle={dailyData.setEntryTitle}
          entryLink={dailyData.entryLink}
          setEntryLink={dailyData.setEntryLink}
          targetTimetable={dailyData.targetTimetable}
          setTargetTimetable={dailyData.setTargetTimetable}
          targetTodo={dailyData.targetTodo}
          setTargetTodo={dailyData.setTargetTodo}
          todoCategory={dailyData.todoCategory}
          setTodoCategory={dailyData.setTodoCategory}
          todoSubCategory={dailyData.todoSubCategory}
          setTodoSubCategory={dailyData.setTodoSubCategory}
          targetPriority={dailyData.targetPriority}
          setTargetPriority={dailyData.setTargetPriority}
          combinedErrorMsg={dailyData.combinedErrorMsg}
          isPendingCombined={dailyData.isPendingCombined}
          handleAddDailyEntry={dailyData.handleAddDailyEntry}
          timetableStartTime={dailyData.timetableStartTime}
          setTimetableStartTime={dailyData.setTimetableStartTime}
          timetableEndTime={dailyData.timetableEndTime}
          setTimetableEndTime={dailyData.setTimetableEndTime}
          timetableDuration={dailyData.timetableDuration}
          setTimetableDuration={dailyData.setTimetableDuration}
          timetableIsTodo={dailyData.timetableIsTodo}
          setTimetableIsTodo={dailyData.setTimetableIsTodo}
          timetableCategory={dailyData.timetableCategory}
          setTimetableCategory={dailyData.setTimetableCategory}
          timetableSubCategory={dailyData.timetableSubCategory}
          setTimetableSubCategory={dailyData.setTimetableSubCategory}
          priorityCategory={dailyData.priorityCategory}
          setPriorityCategory={dailyData.setPriorityCategory}
          prioritySubCategory={dailyData.prioritySubCategory}
          setPrioritySubCategory={dailyData.setPrioritySubCategory}
          timetableScheduleType={dailyData.timetableScheduleType}
          setTimetableScheduleType={dailyData.setTimetableScheduleType}
          chooseDate={dailyData.chooseDate}
          setChooseDate={dailyData.setChooseDate}
          timetableDayOfWeek={dailyData.timetableDayOfWeek}
          setTimetableDayOfWeek={dailyData.setTimetableDayOfWeek}
          timetableDaysOfWeek={dailyData.timetableDaysOfWeek}
          setTimetableDaysOfWeek={dailyData.setTimetableDaysOfWeek}
          onClose={() => setShowAddForm(false)}
        />
      )}

      {/* Main Content */}
      <div className="grid gap-6 grid-cols-12">
        {/* Priorities Section */}
        <div className="col-span-12 lg:col-span-6 bento-card p-6">
          <PrioritiesList
            listPriorities={dailyData.listPriorities}
            isLoading={dailyData.prioritiesLoading}
            isError={dailyData.prioritiesError}
            handleToggleCompleted={dailyData.handleTogglePriority}
            handleDeletePriority={dailyData.handleDeletePriority}
            handleUpdatePriority={dailyData.handleUpdatePriority}
            pendingPriorityIds={dailyData.pendingPriorityIds}
          />
        </div>

        {/* To-Dos Section */}
        <div className="col-span-12 lg:col-span-6 bento-card p-6">
          <DailyTodos
            todos={dailyData.todos}
            isLoading={dailyData.todosLoading || dailyData.habitsLoading}
            todosError={dailyData.todosError}
            habitsError={dailyData.habitsError}
            handleToggleCompleted={dailyData.handleToggleTodo}
            handleDeleteTodo={dailyData.handleDeleteTodo}
            handleUpdateTodo={dailyData.handleUpdateTodo}
            handlePromoteTodoToPriority={dailyData.handlePromoteTodoToPriority}
            pendingTodoIds={dailyData.pendingTodoIds}
            promotingTodoIds={dailyData.promotingTodoIds}
            habits={dailyData.habits}
            handleToggleHabit={dailyData.handleToggleHabit}
            pendingHabitIds={dailyData.pendingHabitIds}
          />
        </div>
      </div>

      {/* Timetable Section */}
      <div className="lg:col-span-12 bento-card p-6">
        <Timetable
          isLoading={dailyData.timetableLoading}
          isError={dailyData.timetableError}
          handleDeleteBlock={dailyData.handleDeleteTimetableBlock}
          handleUpdateBlock={dailyData.handleUpdateTimetableBlock}
          activeDayBlocks={dailyData.activeDayBlocks}
          timetableList={dailyData.timetableList}
          googleConnected={googleSync.isConnected}
          isSyncingGoogle={googleSync.isSyncing}
          onSyncGoogle={googleSync.triggerSync}
        />
      </div>

      {/* Reflections & Pics of the Day Section */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6 bento-card p-6">
          <DailyReflections
            isLoading={dailyData.logLoading}
            isError={dailyData.logError}
            activeTab={dailyData.activeReflectionTab}
            setActiveTab={dailyData.setActiveReflectionTab}
            journal={dailyData.journal}
            setJournal={dailyData.setJournal}
            notes={dailyData.notes}
            setNotes={dailyData.setNotes}
            gratitude={dailyData.gratitude}
            setGratitude={dailyData.setGratitude}
            handleSave={dailyData.handleSaveReflections}
            isPendingSave={dailyData.reflectionsSavePending}
          />
        </div>

        <div className="lg:col-span-6 bento-card p-6">
          <DailyPics
            isLoading={dailyData.logLoading}
            isError={dailyData.logError}
            isUploading={dailyData.isUploadingPic}
            errorMsg={dailyData.picErrorMsg}
            picUrls={dailyData.picUrls}
            picUrl={dailyData.picUrl}
            handleFileChange={dailyData.handleFileChange}
            handleUploadFiles={dailyData.handleUploadFiles}
            handleDelete={dailyData.handleDeletePic}
            isPendingSave={dailyData.picSavePending}
          />
        </div>
      </div>
    </div>
  )
}
