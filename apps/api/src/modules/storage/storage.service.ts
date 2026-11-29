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

  async remove(filePath: string) {
    const { error } = await supabase.storage
      .from(env.SUPABASE_BUCKET_NAME)
      .remove([filePath]);

    if (error) {
      throw new AppError(
        `Erro ao remover arquivo: ${error.message}`,
        StatusCodes.BAD_GATEWAY,
        "STORAGE_DELETE_ERROR",
      );
    }
  },

  async createSignedUrl(filePath: string, expiresIn: number = 60) {
    const { data, error } = await supabase.storage
      .from(env.SUPABASE_BUCKET_NAME)
      .createSignedUrl(filePath, expiresIn, {
        download: true,
      });

    if (error) {
      throw new AppError(
        `Erro ao gerar link de download: ${error.message}`,
        StatusCodes.BAD_GATEWAY,
        "STORAGE_SIGNED_URL_ERROR",
      );
    }

    return data.signedUrl;
  },
};
