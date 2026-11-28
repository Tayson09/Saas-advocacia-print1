import { supabase } from "../../config/supabase.js";
import { env } from "../../config/env.js";
import { AppError } from "../../helpers/errors/app-error.js";
import { StatusCodes } from "http-status-codes";

export const StorageService = {
  async upload(file: Buffer, filePath: string, mimeType: string) {
    if (!file.length) {
      throw new AppError(
        "Arquivo vazio.",
        StatusCodes.BAD_REQUEST,
        "EMPTY_FILE",
      );
    }
    
    const { data, error } = await supabase.storage
      .from(env.SUPABASE_BUCKET_NAME)
      .upload(filePath, file, {
        contentType: mimeType,
        upsert: false,
      });

    if (error) {
      throw new AppError(
        `Erro ao enviar arquivo: ${error.message}`,
        StatusCodes.BAD_GATEWAY,
        "STORAGE_UPLOAD_ERROR",
      );
    }
    return data;
  },
};
