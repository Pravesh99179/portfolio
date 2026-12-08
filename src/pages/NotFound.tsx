import { Button } from "../design-system";

export default function NotFound() {
  return (
    <section className="block">
      <h1>This page doesn't exist</h1>
      <p><Button to="/" variant="secondary" iconEnd="→">Back to the home page</Button></p>
    </section>
  );
}
