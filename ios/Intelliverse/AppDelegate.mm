#import "AppDelegate.h"
#import <React/RCTBundleURLProvider.h>
#import <Firebase.h>
#import "RNCallKeep.h"
#import <PushKit/PushKit.h>
#import "RNVoipPushNotificationManager.h"
#import <UserNotifications/UserNotifications.h>

@interface AppDelegate () <UNUserNotificationCenterDelegate>
@end

@implementation AppDelegate

- (BOOL)application:(UIApplication *)application didFinishLaunchingWithOptions:(NSDictionary *)launchOptions
{
  self.moduleName = @"Intelliverse";
  self.initialProps = @{};
  
  NSDictionary *bundleInfo = [[NSBundle mainBundle] infoDictionary];
  NSString *appName = [bundleInfo objectForKey:@"CFBundleDisplayName"];
  
  [RNCallKeep setup:@{
    @"appName": appName,
    @"maximumCallGroups": @3,
    @"maximumCallsPerCallGroup": @1,
    @"supportsVideo": @NO,
    @"imageName": @"CallKitIcon"
  }];
  
  [RNVoipPushNotificationManager voipRegistration];
  
  [FIRApp configure];
  
  [UNUserNotificationCenter currentNotificationCenter].delegate = self;
  
  return [super application:application didFinishLaunchingWithOptions:launchOptions];
}

- (NSURL *)sourceURLForBridge:(RCTBridge *)bridge
{
  return [self bundleURL];
}

- (NSURL *)bundleURL
{
#if DEBUG
  return [[RCTBundleURLProvider sharedSettings] jsBundleURLForBundleRoot:@"index"];
#else
  return [[NSBundle mainBundle] URLForResource:@"main" withExtension:@"jsbundle"];
#endif
}

- (void)userNotificationCenter:(UNUserNotificationCenter *)center
       willPresentNotification:(UNNotification *)notification
         withCompletionHandler:(void (^)(UNNotificationPresentationOptions options))completionHandler
{
  NSLog(@"🔔 Foreground notification: %@", notification.request.content.userInfo);
  
  if (@available(iOS 14.0, *)) {
    completionHandler(UNNotificationPresentationOptionSound | 
                     UNNotificationPresentationOptionBanner | 
                     UNNotificationPresentationOptionBadge);
  } else {
    completionHandler(UNNotificationPresentationOptionSound | 
                     UNNotificationPresentationOptionAlert | 
                     UNNotificationPresentationOptionBadge);
  }
}

- (void)userNotificationCenter:(UNUserNotificationCenter *)center
didReceiveNotificationResponse:(UNNotificationResponse *)response
         withCompletionHandler:(void(^)(void))completionHandler
{
  NSLog(@"👆 Notification tapped: %@", response.notification.request.content.userInfo);
  completionHandler();
}

- (void)pushRegistry:(PKPushRegistry *)registry 
didUpdatePushCredentials:(PKPushCredentials *)credentials 
             forType:(PKPushType)type {
  [RNVoipPushNotificationManager didUpdatePushCredentials:credentials forType:(NSString *)type];
}

- (void)pushRegistry:(PKPushRegistry *)registry 
didInvalidatePushTokenForType:(PKPushType)type
{
}

- (void)pushRegistry:(PKPushRegistry *)registry 
didReceiveIncomingPushWithPayload:(PKPushPayload *)payload 
             forType:(PKPushType)type 
withCompletionHandler:(void (^)(void))completion {
  
  NSLog(@"payload -> %@", payload);
  
  NSDictionary *aps = payload.dictionaryPayload[@"aps"];
  NSString *from = aps[@"callerId"];
  NSString *callType = aps[@"type"];
  
  NSUUID *uuid = [NSUUID UUID];
  NSLog(@"aps -> %@ - %@ - %@", uuid, from, callType);
  
  [RNVoipPushNotificationManager addCompletionHandler:[uuid UUIDString] 
                                    completionHandler:completion];
  
  [RNVoipPushNotificationManager didReceiveIncomingPushWithPayload:payload 
                                                            forType:(NSString *)type];
  
  [RNCallKeep reportNewIncomingCall:[uuid UUIDString] 
                             handle:from 
                         handleType:@"generic" 
                           hasVideo:NO 
                  localizedCallerName:from 
                      supportsHolding:YES 
                         supportsDTMF:NO 
                     supportsGrouping:NO 
                   supportsUngrouping:NO 
                        fromPushKit:YES 
                            payload:nil 
              withCompletionHandler:Nil];
  
  completion();
}

@end