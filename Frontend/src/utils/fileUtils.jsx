// Simple text extraction utilities for different file types

export const extractTextFromFile = async (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = async (e) => {
      try {
        const content = e.target.result;

        if (file.type === "application/pdf") {
          try {
            const text = await extractPDFText();
            resolve(text);
          } catch {
            resolve(
              "PDF text extraction not available. Please convert your PDF to text format or copy-paste the content."
            );
          }
        } else if (file.type === "text/plain") {
          resolve(content);
        } else if (
          file.type.includes("document") ||
          file.name.endsWith(".doc") ||
          file.name.endsWith(".docx")
        ) {
          resolve(extractTextFromWordDoc(content));
        } else {
          resolve(content);
        }
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = () => reject(new Error("Failed to read file"));

    if (file.type === "application/pdf") {
      reader.readAsArrayBuffer(file);
    } else {
      reader.readAsText(file);
    }
  });
};

const extractPDFText = async () => {
  throw new Error("PDF parsing requires additional setup");
};

const extractTextFromWordDoc = (content) => {
  if (typeof content === "string") {
    return content
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }
  return "Word document text extraction not available. Please convert to text format.";
};

export const validateFile = (file) => {
  const maxSize = 10 * 1024 * 1024; // 10MB
  const allowedTypes = [
    "application/pdf",
    "text/plain",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ];

  if (file.size > maxSize) {
    throw new Error("File size exceeds 10MB limit");
  }

  const lowerName = file.name.toLowerCase();
  if (
    !allowedTypes.includes(file.type) &&
    !lowerName.endsWith(".txt") &&
    !lowerName.endsWith(".doc") &&
    !lowerName.endsWith(".docx") &&
    !lowerName.endsWith(".pdf")
  ) {
    throw new Error(
      "Unsupported file type. Please use PDF, DOC, DOCX, or TXT files."
    );
  }

  return true;
};
