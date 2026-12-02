import { usePromise } from "@raycast/utils";
import { getTargetFolder } from "../lib/finder/target";

export function useTargetFolder(defaultFolder: string) {
  return usePromise(getTargetFolder, [defaultFolder], {
    failureToastOptions: { title: "Couldn't find the target folder" },
  });
}
