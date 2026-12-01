export default function About() {
  return (
    <section>
      <h1>About TaskFlow</h1>
      <p>TaskFlow helps students and small teams keep track of what needs to be done, by when, and how urgent it is.</p>
      <h2>What you can do</h2>
      <ul className="plain">
        <li>Create an account and keep your own private task list.</li>
        <li>Add, edit, complete, and delete tasks, saved in the cloud.</li>
        <li>Search, filter, and sort your list.</li>
        <li>See progress on the dashboard and deadlines on the calendar.</li>
      </ul>
      <h2>Built with</h2>
      <p>React, TypeScript, Vite, Firebase Authentication, Cloud Firestore, and Vercel.</p>
    </section>
  );
}
