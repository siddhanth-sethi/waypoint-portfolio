// tags — polymorphic `as` props take an HTML tag name. Rendering goes through one intrinsic type because
// React Three Fiber adds every three.js element to the global JSX namespace, and a union over all of them
// collapses the props of a generic `ElementType` to `never` (D-042).
export type HtmlTag = keyof HTMLElementTagNameMap;
// Components render it as `const Tag = as as "div"`: one intrinsic type, whose props all our tags share.
