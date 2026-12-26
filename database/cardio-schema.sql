-- Preserve every existing row and stable sync identifier; only expand types and add optional classification.
alter table public.imported_activities
  add column if not exists cardio_machine text;
alter table public.imported_activities
  add constraint imported_activities_cardio_machine_check check (
    cardio_machine is null or cardio_machine in ('stair_stepper','elliptical','rowing','stationary_cycling','treadmill')
  );
alter table public.imported_activities
  add constraint imported_activities_activity_type_cardio_check check (
    activity_type in ('running','walking','cycling','swimming','stair_stepper','elliptical','rowing')
  );
alter table public.imported_activities
  drop constraint imported_activities_activity_type_check;
