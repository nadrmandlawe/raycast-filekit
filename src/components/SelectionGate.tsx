import { Action, ActionPanel, Color, Icon, List } from "@raycast/api";
import { usePromise } from "@raycast/utils";
import type { ReactNode } from "react";
import { describeError } from "../lib/errors";
import { getSelection } from "../lib/finder/selection";

/** Loads the Finder selection and renders children with it, or an explanation when there is none. */
export function SelectionGate({ children }: { children: (paths: string[]) => ReactNode }) {
  const { data, isLoading, error, revalidate } = usePromise(getSelection);
  if (error) {
    const { title, message } = describeError(error);
    return (
      <List>
        <List.EmptyView
          icon={{ source: Icon.Finder, tintColor: Color.SecondaryText }}
          title={title}
          description={message}
          actions={
            <ActionPanel>
              <Action title="Try Again" icon={Icon.ArrowClockwise} onAction={revalidate} />
            </ActionPanel>
          }
        />
      </List>
    );
  }
  if (isLoading || !data) {
    return <List isLoading />;
  }
  return <>{children(data)}</>;
}
