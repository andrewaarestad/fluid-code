"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
class UrlGen {
    static urlForPasswordReset(token) {
        return Promise.resolve("https://ziskapp.com/reset-password/" + token.value);
    }
}
exports.UrlGen = UrlGen;
//# sourceMappingURL=url-gen.js.map