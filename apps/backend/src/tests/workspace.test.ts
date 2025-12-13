import fs from 'fs';
import path from 'path';

describe('Workspace Initialization', () => {
    const rootDir = path.resolve(__dirname, '../../../../');

    test('should have apps/backend directory', () => {
        expect(fs.existsSync(path.join(rootDir, 'apps/backend'))).toBe(true);
    });

    test('should have apps/frontend directory', () => {
        expect(fs.existsSync(path.join(rootDir, 'apps/frontend'))).toBe(true);
    });

    test('should have sql/migrations directory', () => {
        expect(fs.existsSync(path.join(rootDir, 'sql/migrations'))).toBe(true);
    });

    test('should have apps/backend/package.json', () => {
        expect(fs.existsSync(path.join(rootDir, 'apps/backend/package.json'))).toBe(true);
    });

    test('should have apps/frontend/package.json', () => {
        expect(fs.existsSync(path.join(rootDir, 'apps/frontend/package.json'))).toBe(true);
    });
});
