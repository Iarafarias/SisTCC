/*
  Warnings:

  - The `status` column on the `meetings` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `type` column on the `notifications` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `status` column on the `students` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `status` column on the `tasks` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - Changed the type of `role` on the `users` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "Role" AS ENUM ('COORDINATION', 'ADVISOR', 'STUDENT');

-- CreateEnum
CREATE TYPE "StudentStatus" AS ENUM ('ACTIVE', 'ON_HOLD', 'COMPLETED');

-- CreateEnum
CREATE TYPE "MeetingStatus" AS ENUM ('SCHEDULED', 'COMPLETED', 'CANCELED');

-- CreateEnum
CREATE TYPE "TaskStatus" AS ENUM ('PENDING', 'IN_PROGRESS', 'DONE');

-- CreateEnum
CREATE TYPE "NotificationType" AS ENUM ('MEETING_CREATED', 'MEETING_UPDATED', 'TASK_CREATED', 'TASK_UPDATED', 'GENERAL');

-- DropForeignKey
ALTER TABLE "advisors" DROP CONSTRAINT "fk_advisors_user";

-- DropForeignKey
ALTER TABLE "meetings" DROP CONSTRAINT "fk_meetings_advisor";

-- DropForeignKey
ALTER TABLE "meetings" DROP CONSTRAINT "fk_meetings_student";

-- DropForeignKey
ALTER TABLE "notifications" DROP CONSTRAINT "fk_notifications_meeting";

-- DropForeignKey
ALTER TABLE "notifications" DROP CONSTRAINT "fk_notifications_task";

-- DropForeignKey
ALTER TABLE "notifications" DROP CONSTRAINT "fk_notifications_user";

-- DropForeignKey
ALTER TABLE "students" DROP CONSTRAINT "fk_students_advisor";

-- DropForeignKey
ALTER TABLE "students" DROP CONSTRAINT "fk_students_user";

-- DropForeignKey
ALTER TABLE "tasks" DROP CONSTRAINT "fk_tasks_advisor";

-- DropForeignKey
ALTER TABLE "tasks" DROP CONSTRAINT "fk_tasks_student";

-- DropIndex
DROP INDEX "ux_students_id_advisor";

-- AlterTable
ALTER TABLE "advisors" ALTER COLUMN "id" DROP DEFAULT,
ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "updated_at" DROP DEFAULT,
ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "meetings" ALTER COLUMN "id" DROP DEFAULT,
ALTER COLUMN "starts_at" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "ends_at" SET DATA TYPE TIMESTAMP(3),
DROP COLUMN "status",
ADD COLUMN     "status" "MeetingStatus" NOT NULL DEFAULT 'SCHEDULED',
ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "updated_at" DROP DEFAULT,
ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "notifications" ALTER COLUMN "id" DROP DEFAULT,
DROP COLUMN "type",
ADD COLUMN     "type" "NotificationType" NOT NULL DEFAULT 'GENERAL',
ALTER COLUMN "read_at" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "students" ALTER COLUMN "id" DROP DEFAULT,
DROP COLUMN "status",
ADD COLUMN     "status" "StudentStatus" NOT NULL DEFAULT 'ACTIVE',
ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "updated_at" DROP DEFAULT,
ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "tasks" ALTER COLUMN "id" DROP DEFAULT,
DROP COLUMN "status",
ADD COLUMN     "status" "TaskStatus" NOT NULL DEFAULT 'PENDING',
ALTER COLUMN "completed_at" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "updated_at" DROP DEFAULT,
ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "users" ALTER COLUMN "id" DROP DEFAULT,
DROP COLUMN "role",
ADD COLUMN     "role" "Role" NOT NULL,
ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "updated_at" DROP DEFAULT,
ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMP(3);

-- DropEnum
DROP TYPE "meeting_status";

-- DropEnum
DROP TYPE "notification_type";

-- DropEnum
DROP TYPE "role";

-- DropEnum
DROP TYPE "student_status";

-- DropEnum
DROP TYPE "task_status";

-- AddForeignKey
ALTER TABLE "students" ADD CONSTRAINT "students_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "students" ADD CONSTRAINT "students_advisor_id_fkey" FOREIGN KEY ("advisor_id") REFERENCES "advisors"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "advisors" ADD CONSTRAINT "advisors_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meetings" ADD CONSTRAINT "meetings_advisor_id_fkey" FOREIGN KEY ("advisor_id") REFERENCES "advisors"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meetings" ADD CONSTRAINT "meetings_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "students"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_advisor_id_fkey" FOREIGN KEY ("advisor_id") REFERENCES "advisors"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "students"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_meeting_id_fkey" FOREIGN KEY ("meeting_id") REFERENCES "meetings"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "tasks"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- RenameIndex
ALTER INDEX "idx_meetings_advisor_id" RENAME TO "meetings_advisor_id_idx";

-- RenameIndex
ALTER INDEX "idx_meetings_starts_at" RENAME TO "meetings_starts_at_idx";

-- RenameIndex
ALTER INDEX "idx_meetings_student_id" RENAME TO "meetings_student_id_idx";

-- RenameIndex
ALTER INDEX "idx_notifications_meeting_id" RENAME TO "notifications_meeting_id_idx";

-- RenameIndex
ALTER INDEX "idx_notifications_task_id" RENAME TO "notifications_task_id_idx";

-- RenameIndex
ALTER INDEX "idx_notifications_user_is_read" RENAME TO "notifications_user_id_is_read_idx";

-- RenameIndex
ALTER INDEX "idx_students_advisor_id" RENAME TO "students_advisor_id_idx";

-- RenameIndex
ALTER INDEX "idx_tasks_advisor_id" RENAME TO "tasks_advisor_id_idx";

-- RenameIndex
ALTER INDEX "idx_tasks_due_date" RENAME TO "tasks_due_date_idx";

-- RenameIndex
ALTER INDEX "idx_tasks_student_id" RENAME TO "tasks_student_id_idx";
