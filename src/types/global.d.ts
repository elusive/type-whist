/** Global definitions for developement **/

// for style loader
declare module "*.css" {
    const styles: any;
    export = styles;
}

// for image imports (url-loader / file-loader)
declare module "*.png" {
    const src: string;
    export default src;
}
