"use client"

import React, { useEffect, useState, useSyncExternalStore } from "react"
import { useDailyPage } from "@/hooks/useDailyPage"
import { useAutoGoogleCalendarSync } from "@/hooks/useGoogleCalendar"
import { AddDailyEntryCard } from "./ui/AddDailyEntryCard"
import { DailyTodos } from "./ui/DailyTodos"
import { DailyHabitsChecklist } from "./ui/DailyHabitsChecklist"
import { Timetable } from "./ui/Timetable"
import { DailyReflections } from "./ui/DailyReflections"
import { DailyPics } from "./ui/DailyPics"
import { format } from "date-fns"
import { Clock, Calendar } from "lucide-react"
import { HeaderPage } from "@/components/ui/HeaderPage"

export function DailyView(): React.JSX.Element {
  const dailyData = useDailyPage()
  const googleSync = useAutoGoogleCalendarSync()
  const { baseDate, handlePrevDay, handleNextDay, handleGoToToday } = dailyData
  const [showAddForm, setShowAddForm] = useState(false)
  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  )

  // Update document title for client-side SEO
  useEffect(() => {
    document.title = "Daily Flow - SansOS Workspace"
  }, [])

  return (
    <div className="mx-auto max-w-7xl gap-4 sm:gap-6 flex flex-col py-2 sm:py-4 animate-in fade-in duration-200">
      <HeaderPage
        title="Daily Flow"
        icon={<Clock className="h-7 w-7 text-primary shrink-0" />}
        description={
          <div className="flex items-center gap-1.5 mt-1">
            <Calendar className="h-4 w-4 text-primary" />
            <span>
              Active Date:{" "}
              <span className="font-semibold text-foreground">
                {isClient ? format(baseDate, "MMMM d, yyyy") : "..."}
              </span>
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

      {/* Main Content: Today's To-Do (Tasks) & Daily Checklist (Habits) */}
      <div className="grid gap-4 sm:gap-6 grid-cols-12">
        <div className="col-span-12 lg:col-span-6 bento-card p-4 sm:p-6">
          <DailyTodos
            todos={dailyData.todos}
            isLoading={dailyData.todosLoading}
            todosError={dailyData.todosError}
            newTodoText={dailyData.newTodoText}
            setNewTodoText={dailyData.setNewTodoText}
            handleAddTodo={dailyData.handleAddTodo}
            isPendingCreate={dailyData.todoCreatePending}
            handleToggleCompleted={dailyData.handleToggleTodo}
            handleDeleteTodo={dailyData.handleDeleteTodo}
            handleUpdateTodo={dailyData.handleUpdateTodo}
            pendingTodoIds={dailyData.pendingTodoIds}
          />
        </div>

        <div className="col-span-12 lg:col-span-6 bento-card p-4 sm:p-6">
          <DailyHabitsChecklist
            habits={dailyData.habits}
            isLoading={dailyData.habitsLoading}
            isError={dailyData.habitsError}
            handleToggleHabit={dailyData.handleToggleHabit}
            pendingHabitIds={dailyData.pendingHabitIds}
          />
        </div>
      </div>

      {/* Timetable Section */}
      <div className="lg:col-span-12 bento-card p-4 sm:p-6">
        <Timetable
          isLoading={dailyData.timetableLoading}
          isError={dailyData.timetableError}
          handleDeleteBlock={dailyData.handleDeleteTimetableBlock}
          handleUpdateBlock={dailyData.handleUpdateTimetableBlock}
          activeDayBlocks={dailyData.activeDayBlocks}
          timetableList={dailyData.timetableList}
          isViewingToday={dailyData.isViewingToday}
          currentTimeStr={dailyData.currentTimeStr}
          googleConnected={googleSync.isConnected}
          isSyncingGoogle={googleSync.isSyncing}
          onSyncGoogle={googleSync.triggerSync}
          showAddForm={showAddForm}
          onToggleAddForm={() => setShowAddForm((prev) => !prev)}
          addFormContent={
            <AddDailyEntryCard
              entryTitle={dailyData.entryTitle}
              setEntryTitle={dailyData.setEntryTitle}
              entryType={dailyData.entryType}
              setEntryType={dailyData.setEntryType}
              entryLink={dailyData.entryLink}
              setEntryLink={dailyData.setEntryLink}
              entryLocation={dailyData.entryLocation}
              setEntryLocation={dailyData.setEntryLocation}
              entryCategory={dailyData.entryCategory}
              setEntryCategory={dailyData.setEntryCategory}
              entrySubCategory={dailyData.entrySubCategory}
              setEntrySubCategory={dailyData.setEntrySubCategory}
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
          }
        />
      </div>

      {/* Reflections & Pics of the Day Section */}
      <div className="grid gap-4 sm:gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6 bento-card p-4 sm:p-6">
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

        <div className="lg:col-span-6 bento-card p-4 sm:p-6">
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
