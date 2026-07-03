import { ALLOWED_FILE_EXTENSIONS } from "../constants/extensionsAllowed";

export const useValidData = () => {

  const isValidDataFile = (file: File) => {
    const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
    return ALLOWED_FILE_EXTENSIONS.includes(ext);
  };

  return { isValidDataFile }
}
