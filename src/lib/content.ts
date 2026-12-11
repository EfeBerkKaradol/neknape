// Markdown gövdesi gerçekten metin içeriyor mu? (Sadece "TODO" yorumu olan dosyalar boş sayılır.)
export const hasBody = (body?: string) => !!body && body.replace(/<!--[\s\S]*?-->/g, '').trim().length > 0;
