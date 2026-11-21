import { eq } from "drizzle-orm"
import { db } from "."
import { subjects } from "./schema/subjects"
import { works } from "./schema/works";

export const createDummyIfNotExist = () => {
  const dummySubject = db.select().from(subjects)
    .where(eq(subjects.isDummy, true)).get();

  if (dummySubject) return;

  db.transaction((tx) => {
    const subject = tx.insert(subjects).values({
      title: 'Несортированное',
      color: '#A4A4A4',
      isDummy: true,
    }).returning().get();

    tx.insert(works).values({
      subjectId: subject.id,
      title: 'Несортированное',
      type: 'work',
      isDummy: true,
    }).run();
  })
}
